import React, { Component } from "react";
import { v4 as uuidv4 } from "uuid";
import "./index.css";

const API_URL = "https://todo-backend-d4l8.onrender.com/todos";

class Todo extends Component {
  state = {
    todos: [],
    newTodo: "",
    tempTodos: [],
  };

  componentDidMount() {
    this.fetchTodos();
  }

  fetchTodos = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      this.setState({ todos: data, tempTodos: [] }); // clear tempTodos on refresh
    } catch (error) {
      console.error("Error fetching todos:", error);
    }
  };

  handleInputChange = (event) => {
    this.setState({ newTodo: event.target.value });
  };

  addTempTodo = () => {
    const { newTodo, tempTodos } = this.state;
    if (newTodo.trim() === "") return;
    const newItem = {
      id: uuidv4(),
      text: newTodo.trim(),
      completed: false,
    };
    this.setState({ tempTodos: [...tempTodos, newItem], newTodo: "" });
  };

  saveTodos = async () => {
    const { tempTodos } = this.state;
    if (tempTodos.length === 0) {
      alert("No new tasks to save!");
      return;
    }

    try {
      for (let tempTodo of tempTodos) {
        await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: tempTodo.text, completed: false }),
        });
      }
      this.setState({ tempTodos: [] });
      this.fetchTodos();
    } catch (error) {
      console.error("Error saving todos:", error);
    }
  };

  deleteTodo = async (id, isTemp) => {
    if (isTemp) {
      this.setState((prevState) => ({
        tempTodos: prevState.tempTodos.filter((todo) => todo.id !== id),
      }));
    } else {
      try {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        this.fetchTodos();
      } catch (error) {
        console.error("Error deleting todo:", error);
      }
    }
  };

  // ✅ Toggle completed
  toggleTodo = async (todo) => {
    try {
      const response = await fetch(`${API_URL}/${todo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (!response.ok) throw new Error("Failed to update");
      const updatedTodo = await response.json();

      this.setState((prevState) => ({
        todos: prevState.todos.map((t) =>
          t.id === updatedTodo.id ? updatedTodo : t
        ),
      }));
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  };

  render() {
    const { todos, tempTodos, newTodo } = this.state;

    return (
      <div className="todo-container">
        <h1 className="title">Todo App</h1>

        <div className="input-container">
          <input
            type="text"
            placeholder="Enter a task"
            value={newTodo}
            onChange={this.handleInputChange}
            className="todo-input"
          />
          <button onClick={this.addTempTodo} className="add-btn">
            Add
          </button>
          <button onClick={this.fetchTodos} className="refresh-btn">
            Refresh
          </button>
        </div>

        <button onClick={this.saveTodos} className="save-btn">
          Save
        </button>

        <ul className="todo-items-container">
          {/* saved todos */}
          {todos.map((todo) => (
            <li key={todo.id} className="todo-item">
              <div className="todo-text-container">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => this.toggleTodo(todo)}
                />
                <span
                  className={
                    todo.completed ? "todo-text completed" : "todo-text"
                  }
                >
                  {todo.text}
                </span>
              </div>
              <button
                className="delete-btn"
                onClick={() => this.deleteTodo(todo.id, false)}
              >
                Delete
              </button>
            </li>
          ))}

          {/* temp todos */}
          {tempTodos.map((todo) => (
            <li key={todo.id} className="todo-item temp">
              <div className="todo-text-container">
                <input type="checkbox" checked={false} readOnly />
                <span className="todo-text">{todo.text}</span>
              </div>
              <button
                className="delete-btn"
                onClick={() => this.deleteTodo(todo.id, true)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
}

export default Todo;
