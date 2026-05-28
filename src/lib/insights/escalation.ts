interface EscalationInput {
  blockedDays: number;
  overdueDays: number;
  priority: string;
  staleDays: number;
}

export function shouldEscalate(input: EscalationInput) {
  const highPriority = input.priority.toLowerCase().includes("high") || input.priority.toLowerCase().includes("critical");
  return (
    input.blockedDays >= 3 ||
    (highPriority && input.overdueDays > 0) ||
    (highPriority && input.staleDays >= 5)
  );
}
