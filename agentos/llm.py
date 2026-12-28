
from crewai import LLM


def get_llm():
    return LLM(
        model="openai/qwen3:4b",
        base_url="http://localhost:11434/v1",
        api_key="ollama",
        temperature=0.2,
        context_window_size=4096,
        max_tokens=1024,
    )


llm = get_llm()
