import { emailWorker } from "./email.worker.js";
import { documentWorker } from "./document.worker.js";
import { whatsappWorker } from "./whatsapp.worker.js";
import { closeBrowser } from "../modules/documents/generators/pdf.generator.js";
// import { smsWorker } from "./sms.worker.js";

console.log("Workers started: email, whatsapp, document");

const shutdown = async () => {
  console.log("Shutting down workers...");

  await Promise.all([
    emailWorker.close(),
    documentWorker.close(),
    whatsappWorker.close(),
    // smsWorker.close(),
  ]);

  await closeBrowser();

  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
