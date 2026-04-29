const fs = require('fs');
const path = 'c:\\Users\\durva\\dr-meet\\base-frontend\\src\\portals\\reception\\pages\\NewAppointment.tsx';
let content = fs.readFileSync(path, 'utf8');

const target = `                                     if (regStep === 3) {
                                        if (!formData.emergencyContactName.trim()) return toast.error('Emergency contact identity is missing');
                                        if (!formData.emergencyContactPhone.trim() || formData.emergencyContactPhone.length !== 10) return toast.error('Valid 10-digit emergency contact phone required');

                                     }`;

const replacement = `                                     if (regStep === 3) {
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

if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(path, content);
    console.log('Successfully updated Step 3 validation');
} else {
    // Try with different line endings or spacing if first attempt fails
    console.log('Target block not found precisely');
    // Smaller attempt
    const smallTarget = "if (!formData.emergencyContactName.trim()) return toast.error('Emergency contact identity is missing');";
    if (content.includes(smallTarget)) {
        console.log('Found smaller target, applying partial replacement');
        const partialReplacement = `if (!formData.emergencyContactName.trim()) return toast.error('Emergency contact identity is missing');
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
                                        return;`;
         content = content.replace(smallTarget + "\n                                        if (!formData.emergencyContactPhone.trim() || formData.emergencyContactPhone.length !== 10) return toast.error('Valid 10-digit emergency contact phone required');", partialReplacement);
         fs.writeFileSync(path, content);
         console.log('Successfully updated Step 3 validation via partial');
    }
}
