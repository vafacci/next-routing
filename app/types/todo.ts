export type Todo = {
  id: string;
  title: string;
  is_done: boolean;
  created_at?: string;
};

export type NewTodo = {
  title: string;
  is_done: boolean;
};

