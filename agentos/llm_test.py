
from crewai import LLM, Agent, Task, Crew, Process

# 1. Local LLM
llm = LLM(
    model="openai/qwen3:4b",
    base_url="http://localhost:11434/v1",
    api_key="ollama",
    temperature=0.2,
    context_window_size=4096,
    max_tokens=512,
)

# 2. Manager Agent
manager = Agent(
    role="AI Project Manager",
    goal="Understand user instructions and create clear project plans",
    backstory="You are an experienced technical project manager.",
    llm=llm,
    verbose=True,
    allow_delegation=False,
    max_iter=2,
)

# 3. Task
task = Task(
    description=(
        "Create a short development plan for a multi-agent "
        "AI management system."
    ),
    expected_output=(
        "A numbered plan with five practical development steps."
    ),
    agent=manager,
)

# 4. Crew
crew = Crew(
    agents=[manager],
    tasks=[task],
    process=Process.sequential,
    verbose=True,
)

# 5. Execute
print("\nStarting AgentOS Manager...\n")

result = crew.kickoff()

print("\n========== MANAGER AI RESULT ==========\n")
print(result)
