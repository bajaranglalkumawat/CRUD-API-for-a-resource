
import json
from app.core.main_head import plan_work


print("\n========== AGENTOS ==========")

user_request = input(
    "\nFounder: What work should I assign? \n> "
)

print("\nMain Head is analyzing your command...\n")

try:
    plan = plan_work(user_request)

    print("\n========== MAIN HEAD PLAN ==========\n")

    print(
        json.dumps(
            plan,
            indent=4,
            ensure_ascii=False
        )
    )

    print("\n========== APPROVAL STATUS ==========")
    print("Founder approval required: YES")

except Exception as error:
    print("\nAgentOS Error:", error)
