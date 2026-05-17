#!/usr/bin/env bun

const args = process.argv.slice(2);
console.log("args", args);

const helpText = `
📦 My CLI Tool

Usage:
  bun index.ts hello        - Prints a greeting
  bun index.ts quote        - Prints a random quote
  bun index.ts todo <task>  - Adds a todo (saves to file)

Examples:
  bun index.ts hello
  bun index.ts quote
  bun index.ts todo "Buy milk"
`;

// If no arguments, show help
if (args.length === 0) {
  console.log(helpText);
  process.exit(0);
}

const command = args[0];

if (command === "hello") {
  console.log("Hello Wold");
} else if (command === "quote") {
  const quotes = [
    "The best time to start was 26 years ago. The second best time is now.",
    "A small thing done is better than a perfect thing imagined.",
    "You're not stuck. You're in the middle of the work.",
  ];
  const random = quotes[Math.floor(Math.random() * quotes.length)];
  console.log(`📖 "${random}"`);
}

if (command === "todo") {
  const task = args?.slice(1).join(" ");
  if (!task) {
    console.log("Please provide a task");
    process.exit(0);
  }
  console.log(task);

  // Simple file-based storage
  const todoFile = "todos.json";
  let todos: string[] = [];

  if (await Bun.file(todoFile).exists()) {
    const content = await Bun.file(todoFile).text();
    todos = JSON.parse(content);
  }
  todos.push(task);
  await Bun.write(todoFile, JSON.stringify(todos, null, 2));
  console.log(`✅ Added: "${task}" (You have ${todos.length} total todos)`);
}
