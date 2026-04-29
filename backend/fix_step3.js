const fs = require('fs');
const path = 'c:\\Users\\durva\\dr-meet\\base-frontend\\src\\portals\\reception\\pages\\NewAppointment.tsx';
let content = fs.readFileSync(path, 'utf8');

// Regex to find Step 3 validation block
const step3Regex = /\/\/\s*Step\s*3\s*Validation\s*if\s*\(regStep\s*===\s*3\)\s*\{[\s\S]*?if\s*\(\!formData\.emergencyContactName\.trim\(\)\)\s*return\s*toast\.error\('Emergency contact identity is missing'\);[\s\S]*?if\s*\(\!formData\.emergencyContactPhone\.trim\(\)\s*\|\|\s*formData\.emergencyContactPhone\.length\s*!==\s*10\)\s*return\s*toast\.error\('Valid 10-digit emergency contact phone required'\);[\s\S]*?\}/;

const replacement = `// Step 3 Validation with high-fidelity uniqueness pulse
                                     if (regStep === 3) {
                                        if (!formData.emergencyContactName.trim()) return toast.error('Emergency contact identity is missing');
                                        if (!formData.emergencyContactPhone.trim() || formData.emergencyContactPhone.length !== 10) return toast.error('Valid 10-digit emergency contact phone required');

                                        // Authenticated archival uniqueness pulse for emergency contact
                                        const checkEmergencyUniqueness = async () => {
                                           try {
                                              const nameData = await api.checkUser('', '', formData.emergencyContactName);
                                              if (nameData.exists) return toast.error('user already exists');
                                              
                                              const phoneData = await api.checkUser(formData.emergencyContactPhone);
                                              if (phoneData.exists) return toast.error('number already exists');

                                              handleRegisterPatient();
                                           } catch (err) {
                                              console.error('Emergency archival uniqueness pulse failure:', err);
                                              handleRegisterPatient();
                                           }
                                        };
                                        checkEmergencyUniqueness();
                                        return;
                                     }`;

if (step3Regex.test(content)) {
    content = content.replace(step3Regex, replacement);
    fs.writeFileSync(path, content);
    console.log('Successfully updated Step 3 validation via regex');
} else {
    console.log('Step 3 block not matched by regex');
    // Try even looser
    const looseRegex = /if\s*\(regStep\s*===\s*3\)\s*\{[\s\S]*?emergencyContactName[\s\S]*?\}/;
    if (looseRegex.test(content)) {
        console.log('Matched via loose regex, applying replacement');
        content = content.replace(looseRegex, replacement);
        fs.writeFileSync(path, content);
        console.log('Successfully updated Step 3 validation via loose regex');
    }
}
