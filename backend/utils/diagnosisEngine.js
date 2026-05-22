const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const PYTHON_SCRIPT_PATH = path.join(__dirname, '../../ai-model/symptom-analysis.py');
const MAPPING_JSON_PATH = path.join(__dirname, '../../ai-model/disease_mapping.json');

// JS Fallback Engine
const runJsDiagnosticFallback = (inputData) => {
  console.log('[DIAGNOSTIC] Running Node.js diagnostic engine fallback...');
  try {
    const symptoms = (inputData.symptoms || []).map(s => s.toLowerCase().trim());
    const age = parseInt(inputData.age || 30, 10);
    const duration = parseInt(inputData.duration || 3, 10);

    const rawMapping = fs.readFileSync(MAPPING_JSON_PATH, 'utf8');
    const mapping = JSON.parse(rawMapping);
    
    let diagnoses = [];
    let isEmergency = false;
    let maxSeverityVal = 0;
    const severityLabelMap = { 'Low': 0, 'Medium': 1, 'High': 2, 'Critical': 3 };
    const revSeverityLabelMap = { 0: 'Low', 1: 'Medium', 2: 'High', 3: 'Critical' };

    const emergencySymptoms = ['chest_pain', 'shortness_of_breath'];
    const matchingEmergency = symptoms.filter(s => emergencySymptoms.includes(s));
    if (matchingEmergency.length >= 2 || (symptoms.includes('chest_pain') && duration >= 1)) {
      isEmergency = true;
      maxSeverityVal = 3;
    }

    for (const item of mapping.diseases) {
      const diseaseName = item.name;
      const diseaseSymptoms = item.symptoms;
      const specialist = item.specialist;
      const baseSeverity = item.severity;
      const precautions = item.precautions;
      const diseaseIsEmergency = item.is_emergency || false;

      const totalWeight = Object.values(diseaseSymptoms).reduce((a, b) => a + b, 0);
      let matchedWeight = 0;
      let matchCount = 0;

      for (const [sym, weight] of Object.entries(diseaseSymptoms)) {
        if (symptoms.includes(sym)) {
          matchedWeight += weight;
          matchCount += 1;
        }
      }

      if (matchCount > 0) {
        let probability = (matchedWeight / totalWeight) * 100;
        
        if (age > 60 || age < 5) {
          probability = Math.min(probability * 1.15, 100.0);
        }
        if (duration > 7) {
          probability = Math.min(probability * 1.1, 100.0);
        }

        let currentSevVal = severityLabelMap[baseSeverity] || 0;
        if (age > 60 && currentSevVal < 3) currentSevVal += 1;
        if (duration > 5 && currentSevVal < 2) currentSevVal += 1;

        const severityLabel = revSeverityLabelMap[Math.min(currentSevVal, 3)];

        if (diseaseIsEmergency || currentSevVal === 3) {
          isEmergency = true;
        }

        if (currentSevVal > maxSeverityVal) {
          maxSeverityVal = currentSevVal;
        }

        diagnoses.append = diagnoses.push({
          disease: diseaseName,
          probability: Math.round(probability * 10) / 10,
          severity: severityLabel,
          precautions,
          specialist,
          is_emergency: diseaseIsEmergency || currentSevVal === 3
        });
      }
    }

    diagnoses.sort((a, b) => b.probability - a.probability);
    if (diagnoses.length > 1) {
      diagnoses = diagnoses.filter(d => d.probability >= 20.0);
      if (diagnoses.length === 0) {
        diagnoses = diagnoses.slice(0, 2);
      }
    }

    if (diagnoses.length === 0) {
      diagnoses.push({
        disease: 'Undetermined Condition',
        probability: 10.0,
        severity: 'Low',
        precautions: [
          'Monitor symptoms closely',
          'Keep a log of when symptoms occur',
          'Ensure sufficient sleep and nutrition',
          'Consult a General Physician if symptoms persist'
        ],
        specialist: 'General Physician',
        is_emergency: false
      });
      maxSeverityVal = 0;
    }

    const maxSeverity = revSeverityLabelMap[maxSeverityVal];
    const recommendations = [];
    if (isEmergency) {
      recommendations.push('EMERGENCY NOTICE: Symptoms suggest an urgent medical condition. Please seek emergency medical care immediately.');
    } else if (maxSeverity === 'High') {
      recommendations.push('We recommend booking a consultation with a specialist as soon as possible.');
    } else {
      recommendations.push('Ensure you get sufficient rest and monitor your condition. Follow the listed precautions.');
    }
    
    if (duration > 3) {
      recommendations.push(`Symptoms have persisted for ${duration} days. Ongoing symptoms require professional medical advice.`);
    }

    return {
      diagnoses,
      max_severity: maxSeverity,
      is_emergency: isEmergency,
      recommendations
    };
  } catch (err) {
    console.error('JS Fallback Error:', err);
    return {
      diagnoses: [{
        disease: 'System Matching Failure',
        probability: 0.0,
        severity: 'Medium',
        precautions: ['Retry diagnosis with simple input parameters'],
        specialist: 'General Physician',
        is_emergency: false
      }],
      max_severity: 'Medium',
      is_emergency: false,
      recommendations: ['Database parsing failed.']
    };
  }
};

// Main entry to run AI diagnostics (attempts Python, falls back to JS)
const runDiagnosis = (inputData) => {
  return new Promise((resolve) => {
    console.log('[DIAGNOSTIC] Running Python diagnosis script...');
    
    const pyProcess = spawn('python', [PYTHON_SCRIPT_PATH]);
    let stdoutData = '';
    let stderrData = '';

    pyProcess.stdout.on('data', (data) => {
      stdoutData += data.toString();
    });

    pyProcess.stderr.on('data', (data) => {
      stderrData += data.toString();
    });

    pyProcess.on('close', (code) => {
      if (code !== 0 || stderrData.trim()) {
        console.warn(`[DIAGNOSTIC WARNING] Python exited with code ${code}. Stderr: ${stderrData}`);
        // Fall back to JS
        const fallbackResult = runJsDiagnosticFallback(inputData);
        resolve(fallbackResult);
      } else {
        try {
          const result = JSON.parse(stdoutData);
          resolve(result);
        } catch (e) {
          console.error('[DIAGNOSTIC ERROR] Failed to parse Python stdout JSON:', e);
          const fallbackResult = runJsDiagnosticFallback(inputData);
          resolve(fallbackResult);
        }
      }
    });

    // Handle process spawn failure (e.g. python not found)
    pyProcess.on('error', (err) => {
      console.warn('[DIAGNOSTIC WARNING] Python process spawn failed:', err.message);
      const fallbackResult = runJsDiagnosticFallback(inputData);
      resolve(fallbackResult);
    });

    // Write input JSON to Python stdin
    try {
      pyProcess.stdin.write(JSON.stringify(inputData));
      pyProcess.stdin.end();
    } catch (e) {
      console.error('[DIAGNOSTIC ERROR] Stdin writing failed:', e);
    }
  });
};

module.exports = { runDiagnosis };
