import React, { useState, useEffect } from "react";
import QuestionForm from "./QuestionForm";
import QuestionList from "./QuestionList";

function App() {
  const [page, setPage] = useState("List");
  const [questions, setQuestions] = useState([]);

  // GET /questions - Fetch all questions when component mounts
  useEffect(() => {
    fetch("http://localhost:4000/questions")
      .then((response) => response.json())
      .then((data) => setQuestions(data))
      .catch((error) => console.error("Error fetching questions:", error));
  }, []);

  // POST /questions - Create a new question
  const handleAddQuestion = (newQuestion) => {
    // Filter out empty answers and create the answers array
    const answers = [
      newQuestion.answer1,
      newQuestion.answer2,
      newQuestion.answer3,
      newQuestion.answer4,
    ].filter(answer => answer.trim() !== ""); // Remove empty answers

    // Make sure we have at least 2 answers
    if (answers.length < 2) {
      alert("Please provide at least 2 answers");
      return;
    }

    fetch("http://localhost:4000/questions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: newQuestion.prompt,
        answers: answers,
        correctIndex: parseInt(newQuestion.correctIndex),
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to create question");
        }
        return response.json();
      })
      .then((data) => {
        // Add the new question to the state
        setQuestions([...questions, data]);
        // Switch back to the list view
        setPage("List");
      })
      .catch((error) => {
        console.error("Error adding question:", error);
        alert("Failed to create question. Please try again.");
      });
  };

  // DELETE /questions/:id - Delete a question
  const handleDeleteQuestion = (id) => {
    fetch(`http://localhost:4000/questions/${id}`, {
      method: "DELETE",
    })
      .then(() => {
        setQuestions(questions.filter((question) => question.id !== id));
      })
      .catch((error) => console.error("Error deleting question:", error));
  };

  // PATCH /questions/:id - Update a question's correct answer
  const handleUpdateQuestion = (id, correctIndex) => {
    fetch(`http://localhost:4000/questions/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ correctIndex }),
    })
      .then((response) => response.json())
      .then((updatedQuestion) => {
        setQuestions(questions.map((question) =>
          question.id === id ? updatedQuestion : question
        ));
      })
      .catch((error) => console.error("Error updating question:", error));
  };

  return (
    <main>
      <nav>
        <button onClick={() => setPage("Form")}>New Question</button>
        <button onClick={() => setPage("List")}>View Questions</button>
      </nav>
      <section>
        <h1>Quiz Questions</h1>
        {page === "Form" ? (
          <QuestionForm onAddQuestion={handleAddQuestion} />
        ) : (
          <QuestionList
            questions={questions}
            onDeleteQuestion={handleDeleteQuestion}
            onUpdateQuestion={handleUpdateQuestion}
          />
        )}
      </section>
    </main>
  );
}

export default App;