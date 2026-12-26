import { enquiryTopics, type EnquiryTopicId } from "@/lib/content/site";
import { sensitiveEnquiryText } from "@/lib/domain/validation";

export const enquiryTopicIds = new Set<string>(enquiryTopics.map((topic) => topic.id));

export type ContactPayload = {
  name: string;
  email: string;
  company: string;
  topic: string;
  subject: string;
  message: string;
  website?: string;
};

export function validateContact(input: ContactPayload): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const company = input.company.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 120) errors.name = "Enter a full name between 2 and 120 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) errors.email = "Enter a valid business email address.";
  if (company.length < 2 || company.length > 160) errors.company = "Enter a company name between 2 and 160 characters.";
  if (!enquiryTopicIds.has(input.topic)) errors.topic = "Select an enquiry category.";
  if (subject.length < 3 || subject.length > 160) errors.subject = "Enter a subject between 3 and 160 characters.";
  if (message.length < 20 || message.length > 4000) errors.message = "Enter a message between 20 and 4000 characters.";

  const sensitive = sensitiveEnquiryText(`${name}\n${email}\n${company}\n${subject}\n${message}`);
  if (sensitive) errors.message = sensitive;
  return errors;
}

export function composeContact(input: ContactPayload) {
  const category = enquiryTopics.find((item) => item.id === (input.topic as EnquiryTopicId))?.label ?? "";
  const name = input.name.trim();
  const email = input.email.trim();
  const company = input.company.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  return {
    name,
    email,
    company,
    category,
    subject,
    message,
    body: [
      `Name: ${name}`,
      `Business email: ${email}`,
      `Company: ${company}`,
      `Category: ${category}`,
      `Subject: ${subject}`,
      "",
      message,
    ].join("\n"),
  };
}
