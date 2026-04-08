import emailjs from "emailjs-com";

export const sendEmail = async (name: string, email: string, projectName: string) => {
  try {
    await emailjs.send(
      "service_d9bextk",
      "template_68mnpsa",
      {
        name: name,
        email: email,
        project_name: projectName,
      },
      "N8hYyP4ePGHPBxtHk"
    );

    console.log("Email sent ✅");
  } catch (error) {
    console.error("Error ❌", error);
  }
};
