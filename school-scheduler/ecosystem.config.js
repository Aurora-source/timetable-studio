module.exports = {
  apps: [
    {
      name: "school-scheduler-api",
      cwd: "./server",
      script: "dist/index.js",
      interpreter: "node",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "350M",
      env: {
        NODE_ENV: "production",
        PORT: "4000",
      },
    },
  ],
};
