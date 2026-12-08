import type { DemoPreset } from '../types/analysis';

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'buggy-python',
    title: 'Buggy Python',
    badge: 'Syntax & Edge Cases',
    language: 'python',
    filename: 'grade_calculator.py',
    recommendedPersona: 'beginner',
    description: 'Contains a syntax error, mutable default argument, division-by-zero, and off-by-one loop bug.',
    code: `def add_student_score(score, history=[]):
    history.append(score)
    return history

def calculate_average(scores)
    total = 0
    for i in range(len(scores) + 1):
        total += scores[i]
    return total / len(scores)

def top_performer(records):
    best = None
    for name, pts in records.items():
        if pts > best:
            best = pts
    return best

print(calculate_average([]))`,
  },
  {
    id: 'vulnerable-js',
    title: 'Vulnerable JS',
    badge: 'XSS & Hardcoded Secret',
    language: 'javascript',
    filename: 'profile_widget.js',
    recommendedPersona: 'security',
    description: 'Exposes a hardcoded live API secret, DOM XSS via innerHTML, and unsafe eval() execution.',
    code: `const PAYMENT_API_SECRET = "demo_secret_token_9f8a7b6c5d4e3f2a1b0c";

function renderUserGreeting(username) {
  const banner = document.getElementById("welcome-banner");
  // Directly injecting unsanitized user input into DOM
  banner.innerHTML = "<div class='greeting'>Hello, " + username + "!</div>";
}

function runCustomFilter(filterExpression, items) {
  const predicate = eval("(" + filterExpression + ")");
  return items.filter(predicate);
}

function saveSession(token) {
  localStorage.setItem("auth_session_token", token);
  console.log("Authenticated with key:", PAYMENT_API_SECRET);
}`,
  },
  {
    id: 'slow-algorithm',
    title: 'Slow O(n²) Loop',
    badge: 'O(n²) Performance',
    language: 'typescript',
    filename: 'find_duplicates.ts',
    recommendedPersona: 'senior',
    description: 'Nested loops and repeated array scans causing quadratic O(n²) runtime on large datasets.',
    code: `interface UserRecord {
  id: string;
  email: string;
}

export function findDuplicateEmails(users: UserRecord[]): string[] {
  const duplicates: string[] = [];

  for (let i = 0; i < users.length; i++) {
    for (let j = i + 1; j < users.length; j++) {
      if (users[i].email.toLowerCase() === users[j].email.toLowerCase()) {
        if (!duplicates.includes(users[i].email)) {
          duplicates.push(users[i].email);
        }
      }
    }
  }

  return duplicates;
}`,
  },
];
