import TodoApp from "./TodoApp";
import styles from "./todo.module.css";

export default function TodosPage() {
  return (
    <main className={styles.page}>
      <section className={styles.container} aria-labelledby="todos-heading">
        <header className={styles.header}>
          <h1 id="todos-heading" className={styles.title}>
            My Tasks
          </h1>
          <p className={styles.subtitle}>
            Add, complete, and delete tasks. Saved automatically in your browser.
          </p>
        </header>
        <TodoApp />
      </section>
    </main>
  );
}
