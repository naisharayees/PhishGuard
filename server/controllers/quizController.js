import Quiz from "../models/QuizResult.js";
import { check } from "../middleware/errorMiddleware.js";
const bank = [
  [
    "A message says your bank account will close today. What should you do?",
    ["Open the link", "Call the number on your card", "Reply with your PIN"],
    1,
    "Use a contact method you already trust.",
  ],
  [
    "What does HTTPS indicate?",
    ["Encrypted transport", "A legitimate business", "A safe download"],
    0,
    "Encryption protects traffic. Fraudulent sites can use it too.",
  ],
  [
    "Which domain controls bank.example.com.attacker.test?",
    ["bank.example.com", "example.com", "attacker.test"],
    2,
    "Read from the right. The preceding labels are subdomains.",
  ],
  [
    "You entered a password on a suspicious site. What comes first?",
    ["Wait", "Change it from a trusted device", "Delete the message"],
    1,
    "Replace exposed and reused passwords promptly and revoke active sessions.",
  ],
  [
    "A caller asks for a one-time sign-in code. What should you do?",
    ["Read it aloud", "Text it", "Hang up and contact support independently"],
    2,
    "A sign-in code can authorise access to your account.",
  ],
];
export function questions(req, res) {
  res.json(bank.map(([question, options]) => ({ question, options })));
}
export async function submit(req, res) {
  const a = req.body.answers;
  check(
    Array.isArray(a) &&
      a.length === bank.length &&
      a.every((i) => Number.isInteger(i) && i >= 0 && i < 3),
    "Answer every question.",
  );
  const review = bank.map(([question, options, key, why], i) => ({
    question,
    answer: options[key],
    why,
    correct: a[i] === key,
  }));
  const result = await Quiz.create({
    userId: req.user.id,
    score: review.filter((r) => r.correct).length,
    totalQuestions: review.length,
  });
  res.status(201).json({ ...result.toObject(), review });
}
export async function history(req, res) {
  res.json(
    await Quiz.find({ userId: req.user.id })
      .sort({ completedAt: -1 })
      .limit(10),
  );
}
