import sys
import json
import os

def load_disease_mapping():
    try:
        # Get path relative to this script
        current_dir = os.path.dirname(os.path.abspath(__file__))
        mapping_path = os.path.join(current_dir, "disease_mapping.json")
        with open(mapping_path, "r") as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading disease mapping: {str(e)}", file=sys.stderr)
        return {"diseases": []}

def analyze_symptoms(input_data):
    symptoms = [s.lower().strip() for s in input_data.get("symptoms", [])]
    body_part = input_data.get("body_part", "General").strip()
    age = int(input_data.get("age", 30))
    gender = input_data.get("gender", "Other").strip()
    duration_days = int(input_data.get("duration", 3))

    disease_mapping = load_disease_mapping()
    diagnoses = []
    
    is_emergency = False
    max_severity_val = 0  # 0: Low, 1: Medium, 2: High, 3: Critical
    severity_label_map = {"Low": 0, "Medium": 1, "High": 2, "Critical": 3}
    rev_severity_label_map = {0: "Low", 1: "Medium", 2: "High", 3: "Critical"}

    # Critical emergency triggers
    emergency_symptoms = ["chest_pain", "shortness_of_breath"]
    matching_emergency_symptoms = [s for s in symptoms if s in emergency_symptoms]
    if len(matching_emergency_symptoms) >= 2 or ("chest_pain" in symptoms and duration_days >= 1):
        is_emergency = True
        max_severity_val = 3

    for item in disease_mapping.get("diseases", []):
        disease_name = item["name"]
        disease_symptoms = item["symptoms"]
        specialist = item["specialist"]
        base_severity = item["severity"]
        precautions = item["precautions"]
        disease_is_emergency = item.get("is_emergency", False)

        # Calculate matching score
        total_possible_weight = sum(disease_symptoms.values())
        matched_weight = 0
        match_count = 0

        for sym, weight in disease_symptoms.items():
            if sym in symptoms:
                matched_weight += weight
                match_count += 1

        if match_count > 0:
            # Probability calculation: ratio of matched weights to total weights
            # Scale slightly based on ratio of matched symptoms
            probability = (matched_weight / total_possible_weight) * 100
            
            # Adjustment factors
            # 1. Age factor: increase probability/severity weight for high-risk ages
            if age > 60 or age < 5:
                probability = min(probability * 1.15, 100.0)
            
            # 2. Duration factor: if duration is long, increase matching weight
            if duration_days > 7:
                probability = min(probability * 1.1, 100.0)

            # Determine disease-specific severity adjustments
            current_sev_val = severity_label_map.get(base_severity, 0)
            if age > 60 and current_sev_val < 3:
                current_sev_val += 1  # Escalates severity for elderly
            
            if duration_days > 5 and current_sev_val < 2:
                current_sev_val += 1 # Escalates long-term symptoms

            severity_label = rev_severity_label_map.get(min(current_sev_val, 3), "Low")

            if disease_is_emergency or current_sev_val == 3:
                is_emergency = True
            
            if current_sev_val > max_severity_val:
                max_severity_val = current_sev_val

            diagnoses.append({
                "disease": disease_name,
                "probability": round(probability, 1),
                "severity": severity_label,
                "precautions": precautions,
                "specialist": specialist,
                "is_emergency": disease_is_emergency or current_sev_val == 3
            })

    # Sort diagnoses by probability descending
    diagnoses.sort(key=lambda x: x["probability"], reverse=True)

    # Filter out extremely low probability matches if we have better matches
    if len(diagnoses) > 1:
        diagnoses = [d for d in diagnoses if d["probability"] >= 20.0]
        # If empty after filtering, take top 2 original matches
        if not diagnoses:
            diagnoses = sorted(diagnoses, key=lambda x: x["probability"], reverse=True)[:2]

    # If no diagnoses match, default to a standard warning
    if not diagnoses:
        diagnoses.append({
            "disease": "Undetermined Condition",
            "probability": 10.0,
            "severity": "Low",
            "precautions": [
                "Monitor symptoms closely",
                "Keep a log of when symptoms occur",
                "Ensure sufficient sleep and nutrition",
                "Consult a General Physician if symptoms persist"
            ],
            "specialist": "General Physician",
            "is_emergency": False
        })
        max_severity_val = 0

    max_severity = rev_severity_label_map.get(max_severity_val, "Low")

    # Generate customized general health recommendations
    recommendations = []
    if is_emergency:
        recommendations.append("EMERGENCY NOTICE: Symptoms suggest an urgent medical condition. Please seek emergency medical care immediately.")
    elif max_severity == "High":
        recommendations.append("We recommend booking a consultation with a specialist as soon as possible.")
    else:
        recommendations.append("Ensure you get sufficient rest and monitor your condition. Follow the listed precautions.")
    
    if duration_days > 3:
        recommendations.append(f"Symptoms have persisted for {duration_days} days. Ongoing symptoms require professional medical advice.")

    return {
        "diagnoses": diagnoses,
        "max_severity": max_severity,
        "is_emergency": is_emergency,
        "recommendations": recommendations
    }

if __name__ == "__main__":
    # Read from stdin
    try:
        input_str = sys.stdin.read()
        if not input_str.strip():
            # Support command line args for basic testing
            if len(sys.argv) > 1:
                input_str = sys.argv[1]
            else:
                input_str = "{}"
        
        input_data = json.loads(input_str)
        result = analyze_symptoms(input_data)
        print(json.dumps(result, indent=2))
    except Exception as e:
        error_result = {
            "error": str(e),
            "diagnoses": [{
                "disease": "Error Processing Symptoms",
                "probability": 0.0,
                "severity": "Medium",
                "precautions": ["Restart application or try different parameters"],
                "specialist": "General Physician",
                "is_emergency": False
            }],
            "max_severity": "Medium",
            "is_emergency": False,
            "recommendations": ["Internal analysis script exception occurred."]
        }
        print(json.dumps(error_result))
