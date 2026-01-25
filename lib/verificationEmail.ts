import { Html } from "next/document";
import { transporter } from "./mailer";

export async function verificationMail(email: string, code: string, subject: string = "Verification Code") {
    await transporter.sendMail({
      //change to custom domain to avoid spam
        from: ' "Flock Management" <adidabarackpilly@gmail.com> ', 
        to: email,
        subject: "Verify your account",
        html: `
            <h3>Verify your email</h3>
            <p> Use this code to activate your account:</p>
            <h2>${code}</h2>
            <p>This code expires in 15 minutes!</p>
        `,
    })
} 