const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide name, email and password' });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }
  next();
};

const validateSymptomCheck = (req, res, next) => {
  const { symptoms, body_part, age, gender, duration } = req.body;
  if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
    return res.status(400).json({ success: false, message: 'Please provide an array of symptoms' });
  }
  if (!body_part || !age || !gender || duration === undefined) {
    return res.status(400).json({ success: false, message: 'Please provide body_part, age, gender, and duration' });
  }
  next();
};

const validateAppointment = (req, res, next) => {
  const { doctorId, date, slot } = req.body;
  if (!doctorId || !date || !slot) {
    return res.status(400).json({ success: false, message: 'Please provide doctorId, date, and slot' });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateSymptomCheck,
  validateAppointment
};
