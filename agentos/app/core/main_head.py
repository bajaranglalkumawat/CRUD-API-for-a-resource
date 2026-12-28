
import json
import re

from openai import OpenAI
from llm import llm


DEPARTMENTS = [
    "sales",
    "marketing",
    "crm",
    "technology",
    "operations",
]


# Connect directly to local Ollama API
client = OpenAI(
    api_key=llm.api_key or "ollama",
    base_url=llm.base_url or "http://localhost:11434/v1",
    timeout=120,
    max_retries=2,
)


def extract_json(raw_output):

    # Find JSON even if model adds extra text
    decoder = json.JSONDecoder()

    start = raw_output.find("{")

    if start == -1:
        raise ValueError("No JSON object found in AI response.")

    data, _ = decoder.raw_decode(raw_output[start:])

    return data


def plan_work(user_request: str):

    if not user_request.strip():
        raise ValueError("Founder instruction cannot be empty.")

    print("\n[MAIN HEAD] Analyzing founder instruction...")

    response = client.chat.completions.create(
        model=llm.model,
        messages=[
            {
                "role": "system",
                "content": """
You are the Chief AI Officer of AgentOS.

Your job is to understand founder commands
and distribute work across departments.

Available departments:
- sales
- marketing
- crm
- technology
- operations

Return ONLY valid JSON.

Required format:
{
  "project_summary": "Short summary",
  "departments": [
    {
      "department": "sales",
      "task": "Specific assignment",
      "deliverable": "Expected result"
    }
  ],
  "requires_founder_approval": true
}

Rules:
1. Select only relevant departments.
2. Every task must be specific.
3. Do not claim work is completed.
4. Never execute external actions.
5. Founder approval is mandatory.
6. Department names must match exactly.
"""
            },
            {
                "role": "user",
                "content": user_request
            }
        ],
        temperature=0.1,
        max_tokens=1200,
        response_format={"type": "json_object"}
    )

    raw_output = response.choices[0].message.content

    if not raw_output:
        raise ValueError("Ollama returned an empty response.")

    data = extract_json(raw_output)

    if not isinstance(data, dict):
        raise ValueError("Invalid AI response format.")

    if not isinstance(data.get("project_summary"), str):
        raise ValueError("Project summary missing.")

    departments = data.get("departments")

    if not isinstance(departments, list):
        raise ValueError("Invalid department list.")

    for item in departments:

        if not isinstance(item, dict):
            raise ValueError("Invalid department task.")

        department = item.get("department")

        if department not in DEPARTMENTS:
            raise ValueError(f"Unknown department: {department}")

        if not isinstance(item.get("task"), str) or not item["task"].strip():
            raise ValueError("Department task missing.")

        if not isinstance(item.get("deliverable"), str) or not item["deliverable"].strip():
            raise ValueError("Department deliverable missing.")

    # Enforce approval policy
    data["requires_founder_approval"] = True

    print("[MAIN HEAD] Task routing completed.")

    return data
