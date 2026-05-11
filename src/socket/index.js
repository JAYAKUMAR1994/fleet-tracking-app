export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    socket.emit("connection:ready", { socketId: socket.id, connectedAt: new Date() });

    socket.on("tracking:join", () => {
      socket.join("tracking");
    });

    socket.on("tracking:leave", () => {
      socket.leave("tracking");
    });
  });
};
