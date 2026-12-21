/* Runs stock changes one at a time, so two orders can't both take the last bird.
   This holds within one server instance only; a database transaction is the lasting fix. */
let queue: Promise<unknown> = Promise.resolve();

export function oneAtATime<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}
