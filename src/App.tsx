import { useState, useEffect } from "react";
import { Check, Trash2, Loader2, Plus } from "lucide-react";

const API_BASE_URL = "http://localhost:8080/api";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoText, setNewTodoText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * APIからTodoリストを取得する
   */
  const fetchTodos = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/todos`);
      if (!response.ok) {
        throw new Error("Todoの取得に失敗しました。");
      }
      const data = await response.json();
      setTodos(data);
    } catch (err: any) {
      setError(err.message);
      console.error("API呼び出しエラー:", err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 新しいTodoを追加する
   */
  const addTodo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;

    // ローディングはフォーム送信中のみ表示
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: newTodoText }), // 注意：Goのバックエンドに合わせて'text'ではなく'title'に修正
      });

      if (!response.ok) {
        throw new Error("Todoの追加に失敗しました。");
      }
      const newTodo = await response.json();
      setTodos([...todos, newTodo]);
      setNewTodoText("");
    } catch (err: any) {
      setError(err.message);
      console.error("API呼び出しエラー:", err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Todoの完了状態を切り替える (楽観的UI更新)
   */
  const toggleTodo = async (id: number) => {
    const originalTodos = [...todos];

    // 1. まずUIを即座に更新する
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );

    // 2. バックグラウンドでAPI呼び出しを行う
    try {
      const todoToUpdate = originalTodos.find((todo) => todo.id === id);
      if (!todoToUpdate) return;

      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ completed: !todoToUpdate.completed }),
      });

      if (!response.ok) {
        // API呼び出しが失敗したら、UIを元の状態に戻す
        setTodos(originalTodos);
        throw new Error("Todoの更新に失敗しました。");
      }
    } catch (err: any) {
      setError(err.message);
      console.error("API呼び出しエラー:", err);
    }
  };

  /**
   * Todoを削除する (楽観的UI更新)
   */
  const deleteTodo = async (id: number) => {
    const originalTodos = [...todos];

    // 1. まずUIを即座に更新する
    setTodos(todos.filter((todo) => todo.id !== id));

    // 2. バックグラウンドでAPI呼び出しを行う
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        console.log(response);

        // API呼び出しが失敗したら、UIを元の状態に戻す
        setTodos(originalTodos);
        throw new Error("Todoの削除に失敗しました。");
      }
    } catch (err: any) {
      setError(err.message);
      console.error("API呼び出しエラー:", err);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-8 transform transition-transform duration-300 hover:scale-[1.01] flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-6 text-center tracking-tight">
          Todoリストアプリ
        </h1>
        <p className="text-gray-500 mb-8 text-center">
          日々のタスクを管理しましょう。
        </p>

        <form
          onSubmit={addTodo}
          className="w-full flex items-center space-x-2 md:space-x-4 mb-8"
        >
          <input
            type="text"
            value={newTodoText}
            onChange={(e) => setNewTodoText(e.target.value)}
            className="flex-1 p-3 md:p-4 text-base md:text-lg border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            placeholder="新しいTodoを入力..."
            disabled={isLoading}
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white p-3 md:p-4 rounded-xl shadow-lg hover:bg-indigo-700 transition-all duration-300 transform active:scale-95 flex items-center justify-center space-x-2"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="animate-spin w-5 h-5 md:w-6 md:h-6" />
            ) : (
              <Plus className="w-5 h-5 md:w-6 md:h-6" />
            )}
            <span className="hidden md:inline">
              {isLoading ? "追加中" : "追加"}
            </span>
          </button>
        </form>

        <div className="w-full">
          {isLoading && todos.length === 0 && (
            <div className="flex items-center justify-center text-indigo-600 space-x-2 py-4">
              <Loader2 className="animate-spin" />
              <span>読み込み中...</span>
            </div>
          )}
          {error && (
            <div className="bg-red-100 text-red-600 p-4 rounded-xl mb-4 text-center">
              {error}
            </div>
          )}

          {!isLoading && !error && todos.length === 0 && (
            <li className="text-center text-gray-400 py-8 text-lg md:text-xl">
              Todoはまだありません。
            </li>
          )}

          <ul className="space-y-4">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className={`flex items-center p-4 rounded-xl shadow-sm transition-all duration-200 cursor-pointer 
                                ${
                                  todo.completed
                                    ? "bg-green-50"
                                    : "bg-gray-50 hover:shadow-md"
                                }`}
              >
                <div
                  onClick={() => toggleTodo(todo.id)}
                  className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center transition-all duration-200
                                 hover:bg-gray-200 mr-4"
                >
                  {todo.completed && (
                    <Check className="w-5 h-5 text-green-500" />
                  )}
                </div>
                <span
                  className={`flex-1 text-lg md:text-xl font-medium transition-colors
                                 ${
                                   todo.completed
                                     ? "text-gray-400 line-through"
                                     : "text-gray-700"
                                 }`}
                >
                  {todo.title}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors ml-4"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
