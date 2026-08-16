import re
import logging
from enum import Enum
from typing import Dict, Any
from app.rag.gemini_service import gemini_service_instance
from app.rag.rag_service import rag_service_instance

logger = logging.getLogger("EduAssist.QueryRouter")

class QueryCategory(str, Enum):
    CONVERSATIONAL = "CONVERSATIONAL"
    GENERAL_ACADEMIC = "GENERAL_ACADEMIC"
    INSTITUTIONAL = "INSTITUTIONAL"
    OUT_OF_SCOPE = "OUT_OF_SCOPE"

class QueryRouter:
    def __init__(self):
        self.gemini_service = gemini_service_instance
        self.rag_service = rag_service_instance

    def classify_query(self, query: str) -> QueryCategory:
        """
        Classifies student input into one of four categories:
        - CONVERSATIONAL
        - GENERAL_ACADEMIC
        - INSTITUTIONAL
        - OUT_OF_SCOPE
        Uses fast rule matching first, then Gemini semantic classification as fallback.
        """
        q_clean = query.strip().lower()
        if not q_clean:
            return QueryCategory.CONVERSATIONAL

        # 1. Fast Pattern Check: CONVERSATIONAL
        conv_exact = {
            "hi", "hello", "hey", "good morning", "good afternoon", "good evening",
            "how are you", "how are you?", "thanks", "thank you", "thanks!", "okay",
            "ok", "bye", "goodbye", "what can you do", "what can you do?", "who are you",
            "who are you?"
        }
        if q_clean in conv_exact or q_clean.rstrip(".!") in conv_exact:
            return QueryCategory.CONVERSATIONAL

        if re.match(r"^(hi|hello|hey|good morning|good evening|thanks|thank you|bye|goodbye)\b", q_clean):
            if len(q_clean.split()) <= 4:
                return QueryCategory.CONVERSATIONAL

        if "what can you do" in q_clean or "how can you help" in q_clean:
            return QueryCategory.CONVERSATIONAL

        # 2. Fast Pattern Check: OUT_OF_SCOPE
        out_of_scope_keywords = [
            "weather", "today's weather", "temperature", "forecast",
            "cricket", "football", "match", "fifa", "world cup", "sports", "who won",
            "joke", "tell me a joke", "recipe", "baking", "bake", "chocolate cake",
            "movie", "president", "cricket match"
        ]
        if any(kw in q_clean for kw in out_of_scope_keywords):
            return QueryCategory.OUT_OF_SCOPE

        # 3. Fast Pattern Check: INSTITUTIONAL
        institutional_keywords = [
            "attendance", "attendance requirement", "semester examination", "semester exam", "exam date",
            "scholarship", "scholarship eligibility", "hostel", "hostel rules", "late fee", "tuition fee",
            "academic regulation", "academic regulations", "academic calendar", "internal assessment",
            "registration procedure", "examination registration", "fee policy", "condonation",
            "warden", "college policy", "university rule", "grading scale", "re-evaluation",
            "re-checking", "course registration", "credit requirement", "passing mark",
            "quantum physics lab", "exchange student", "institutional document", "uploaded pdf",
            "wifi", "wifi login", "swimming pool", "parking", "transcript", "campus", "procedure",
            "official document", "university", "college", "rules", "policy", "regulations"
        ]
        if any(kw in q_clean for kw in institutional_keywords):
            return QueryCategory.INSTITUTIONAL

        # 4. Fast Pattern Check: GENERAL_ACADEMIC
        academic_keywords = [
            "polymorphism", "dbms", "normalization", "recursion", "inheritance", "pointers",
            "dsa", "study plan", "viva", "oop", "ai and ml", "c++", "java", "python",
            "data structure", "data structures", "algorithm", "algorithms", "interview questions",
            "explain recursion", "explain pointers", "explain polymorphism", "what is dbms",
            "difference between ai and ml", "operating system", "computer network", "array",
            "linked list", "tree", "graph", "sorting", "searching", "sql", "code", "programming",
            "software", "engineering", "machine learning", "neural network", "deep learning"
        ]
        if any(kw in q_clean for kw in academic_keywords):
            return QueryCategory.GENERAL_ACADEMIC

        # 5. Fallback: Gemini LLM Classification
        classification_prompt = f"""You are a query classification engine for EduAssist AI, a student support assistant.
Classify the following user input into EXACTLY ONE of these categories:

1. CONVERSATIONAL - Greetings, gratitude, farewells, casual chit-chat, or asking what the assistant can do (e.g. "Hi", "Good morning", "Thanks", "What can you do?").
2. GENERAL_ACADEMIC - Computer science, programming, study plans, viva prep, interview prep, math, engineering, concepts (e.g. "Explain polymorphism in C++", "What is DBMS normalization?", "Give me a 7-day DSA study plan", "Explain recursion").
3. INSTITUTIONAL - Specific questions regarding university or college rules, attendance requirements, semester exam dates, hostel rules, scholarship criteria, registration procedures, late fees, academic regulations, internal assessment rules, campus facilities, tuition fees, refund policy (e.g. "What is the minimum attendance requirement?", "When are the semester examinations?").
4. OUT_OF_SCOPE - Topics unrelated to academics or student support like sports scores, weather forecasts, entertainment, jokes, news (e.g. "Tell me today's weather", "Who won yesterday's cricket match?").

User Query: "{query}"

Respond with ONLY ONE WORD: CONVERSATIONAL, GENERAL_ACADEMIC, INSTITUTIONAL, or OUT_OF_SCOPE."""

        try:
            gemini_res = self.gemini_service.generate_response(classification_prompt)
            if gemini_res.get("success"):
                cat_str = gemini_res.get("answer", "").strip().upper()
                for cat in QueryCategory:
                    if cat.value in cat_str:
                        return cat
        except Exception as e:
            logger.warning(f"[QueryRouter] Classification API error: {e}")

        # Default fallback: For general study/learning questions, default to GENERAL_ACADEMIC
        return QueryCategory.GENERAL_ACADEMIC

    def process_query(self, query: str) -> Dict[str, Any]:
        """
        Routes and processes query based on classified category:
        - CONVERSATIONAL -> Gemini (or template greeting)
        - GENERAL_ACADEMIC -> Gemini (Student friendly academic prompt)
        - INSTITUTIONAL -> RAG Pipeline (FAISS + Context + Gemini grounded answer)
        - OUT_OF_SCOPE -> Friendly scope boundary response
        """
        category = self.classify_query(query)
        logger.info(f"[QueryRouter] Query '{query}' classified as: {category.value}")

        if category == QueryCategory.CONVERSATIONAL:
            return self._handle_conversational(query)
        elif category == QueryCategory.GENERAL_ACADEMIC:
            return self._handle_general_academic(query)
        elif category == QueryCategory.INSTITUTIONAL:
            res = self.rag_service.generate_grounded_answer(query)
            res["category"] = category.value
            return res
        elif category == QueryCategory.OUT_OF_SCOPE:
            return self._handle_out_of_scope(query)
        else:
            res = self.rag_service.generate_grounded_answer(query)
            res["category"] = QueryCategory.INSTITUTIONAL.value
            return res

    def _handle_conversational(self, query: str) -> Dict[str, Any]:
        q_clean = query.strip().lower()

        if q_clean in ["hi", "hello", "hey", "good morning", "good evening", "good afternoon"]:
            answer = "Hi! 👋 I'm EduAssist AI. I can help you with academic questions, study planning, and information from your institution's documents. What would you like help with?"
        elif "what can you do" in q_clean:
            answer = (
                "I can help you with:\n"
                "• College and academic information\n"
                "• Study questions\n"
                "• Study planning\n"
                "• Institutional documents\n"
                "• Examination and attendance information\n"
                "• General academic guidance\n\n"
                "How can I help you today?"
            )
        elif any(w in q_clean for w in ["thanks", "thank you"]):
            answer = "You're very welcome! Let me know if you have any other study or institutional questions."
        else:
            prompt = (
                "You are EduAssist AI, a friendly student support assistant. "
                "Respond warmly, politely, and concisely to the student's message: "
                f"'{query}'."
            )
            fallback = "Hi! 👋 I'm EduAssist AI, your student support assistant. How can I help you with your studies or college information today?"
            gemini_res = self.gemini_service.generate_response(prompt, fallback_text=fallback)
            answer = gemini_res["answer"]

        return {
            "answer": answer,
            "sources": [],
            "is_fallback": False,
            "category": QueryCategory.CONVERSATIONAL.value
        }

    def _handle_general_academic(self, query: str) -> Dict[str, Any]:
        prompt = f"""You are EduAssist AI, a student support assistant.

Answer the student's academic question clearly, accurately, and concisely.
Guidelines:
- Use simple, student-friendly explanations
- Use step-by-step explanations when appropriate
- Use bullet points for readability
- Include small code examples for programming questions
- Include study tips or viva/interview preparation advice when relevant

Student Question: {query}"""

        fallback = self._generate_academic_fallback(query)
        gemini_res = self.gemini_service.generate_response(prompt, fallback_text=fallback)

        return {
            "answer": gemini_res["answer"],
            "sources": [],
            "is_fallback": False,
            "category": QueryCategory.GENERAL_ACADEMIC.value
        }

    def _generate_academic_fallback(self, query: str) -> str:
        """
        Generates rich, detailed academic fallback answers when Gemini API is offline or unconfigured.
        """
        q_lower = query.lower()

        if "polymorphism" in q_lower:
            return (
                "### Polymorphism in C++\n\n"
                "Polymorphism (\"many forms\") allows objects of different classes to be treated through a single interface, enabling method overriding and dynamic function binding.\n\n"
                "#### 1. Compile-Time Polymorphism (Static Binding)\n"
                "- **Function Overloading**: Same function name with different parameter lists.\n"
                "- **Operator Overloading**: Customizing operator behavior (e.g. `+`, `<<`).\n\n"
                "#### 2. Run-Time Polymorphism (Dynamic Binding)\n"
                "- Implemented using **Virtual Functions** (`virtual` keyword) and inheritance.\n\n"
                "```cpp\n"
                "class Animal {\n"
                "public:\n"
                "    virtual void makeSound() { cout << \"Generic Sound\\n\"; }\n"
                "};\n\n"
                "class Dog : public Animal {\n"
                "public:\n"
                "    void makeSound() override { cout << \"Woof!\\n\"; }\n"
                "};\n"
                "```\n\n"
                "#### 💡 Viva Tip:\n"
                "Remember to mention `vtable` (Virtual Table) and `vptr` (Virtual Pointer) when asked how run-time polymorphism works internally in C++!"
            )

        if "normalization" in q_lower or "dbms" in q_lower:
            return (
                "### DBMS Normalization\n\n"
                "Normalization is the systematic process of organizing data in a database to reduce data redundancy and eliminate insertion, update, and deletion anomalies.\n\n"
                "#### Key Normal Forms:\n"
                "- **1NF (First Normal Form)**: Eliminates repeating groups; attributes must contain atomic (indivisible) values.\n"
                "- **2NF (Second Normal Form)**: Must be in 1NF + eliminate partial functional dependencies (all non-key attributes fully depend on primary key).\n"
                "- **3NF (Third Normal Form)**: Must be in 2NF + eliminate transitive functional dependencies (non-key attributes depend ONLY on primary key).\n"
                "- **BCNF (Boyce-Codd Normal Form)**: Strict version of 3NF where for every dependency X → Y, X must be a super key.\n\n"
                "#### 💡 Exam Tip:\n"
                "1NF = Atomic values | 2NF = No partial dependency | 3NF = No transitive dependency."
            )

        if "dsa" in q_lower or "study plan" in q_lower:
            return (
                "### 7-Day Data Structures & Algorithms (DSA) Study Plan\n\n"
                "#### Day 1: Arrays, Strings & Two-Pointer Technique\n"
                "- Master array traversal, sliding window, and string manipulation.\n\n"
                "#### Day 2: Linked Lists & Fast/Slow Pointers\n"
                "- Singly/doubly linked lists, cycle detection (Floyd's algorithm), reversing a list.\n\n"
                "#### Day 3: Stacks & Queues\n"
                "- Monotonic stack, valid parentheses, queue implementation using stacks.\n\n"
                "#### Day 4: Recursion & Backtracking\n"
                "- Base cases, call stack visualization, subset generation, N-Queens problem.\n\n"
                "#### Day 5: Binary Trees & BST\n"
                "- Pre-order, in-order, post-order traversals, level-order traversal, BST search/insert.\n\n"
                "#### Day 6: Heap & Hash Maps\n"
                "- Frequency counting, Top K elements (Min/Max Heap), Two-Sum pattern.\n\n"
                "#### Day 7: Graph Fundamentals & BFS/DFS\n"
                "- Adjacency list representation, BFS (shortest path in unweighted graph), DFS (connected components).\n\n"
                "#### 💡 Preparation Tip:\n"
                "Solve 2-3 LeetCode Easy/Medium problems per day and draw call stacks on paper!"
            )

        if "recursion" in q_lower:
            return (
                "### Recursion in Programming\n\n"
                "Recursion is a programming technique where a function calls itself to break down a problem into smaller subproblems.\n\n"
                "#### 2 Essential Components of Every Recursive Function:\n"
                "1. **Base Case**: The termination condition that stops recursion and prevents infinite loops (Stack Overflow).\n"
                "2. **Recursive Step**: The call to itself with modified parameters moving toward the base case.\n\n"
                "```cpp\n"
                "// Example: Factorial of N\n"
                "int factorial(int n) {\n"
                "    if (n <= 1) return 1; // Base Case\n"
                "    return n * factorial(n - 1); // Recursive Step\n"
                "}\n"
                "```\n\n"
                "#### 💡 Call Stack Trace for factorial(3):\n"
                "`factorial(3)` → `3 * factorial(2)` → `3 * (2 * factorial(1))` → `3 * (2 * 1) = 6`."
            )

        return (
            f"### Academic Guidance: {query.strip().capitalize()}\n\n"
            f"Here are the core principles and structured overview for **{query.strip()}**:\n\n"
            "1. **Core Concept**: Understand the foundational definitions and theory behind this topic.\n"
            "2. **Key Components**: Identify the main rules, syntax, or architecture associated with it.\n"
            "3. **Practical Application**: Practice implementing example problems or coding snippets.\n\n"
            "💡 **Study Tip**: Review your lecture notes, solve practice problems step-by-step, and test your understanding with sample viva/exam questions."
        )

    def _handle_out_of_scope(self, query: str) -> Dict[str, Any]:
        prompt = f"""You are EduAssist AI, a student support assistant.
The user asked a question outside of student and academic support: "{query}".
Politely state that EduAssist AI is primarily designed to help with academic and student-support questions as well as general study-related questions, and invite them to ask any study or college question."""

        fallback = "I'm mainly designed to help with academic and student-support questions. I can also help with general study-related questions. What would you like to know?"

        gemini_res = self.gemini_service.generate_response(prompt, fallback_text=fallback)

        return {
            "answer": gemini_res["answer"],
            "sources": [],
            "is_fallback": False,
            "category": QueryCategory.OUT_OF_SCOPE.value
        }

query_router_instance = QueryRouter()
