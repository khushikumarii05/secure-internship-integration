const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[0-9+()\-\s]{7,20}$/;

function validateApplication(input) {
  const errors = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, errors: { form: "Please submit a valid application." } };
  }

  const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const education = typeof input.education === "string" ? input.education.trim() : "";
  const coverNote = typeof input.coverNote === "string" ? input.coverNote.trim() : "";
  const internshipId = Number(input.internshipId);

  if (fullName.length < 2 || fullName.length > 80) errors.fullName = "Name must be 2–80 characters.";
  if (!EMAIL_RE.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (!PHONE_RE.test(phone)) errors.phone = "Enter a valid phone number (7–20 characters).";
  if (education.length < 2 || education.length > 120) errors.education = "Education must be 2–120 characters.";
  if (coverNote.length < 20 || coverNote.length > 1000) errors.coverNote = "Cover note must be 20–1000 characters.";
  if (!Number.isInteger(internshipId) || internshipId < 1) errors.internshipId = "Choose a valid internship.";

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { fullName, email, phone, education, coverNote, internshipId }
  };
}

module.exports = { validateApplication };
