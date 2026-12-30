module.exports = {
  plugins: {
    tailwindcss: {
      content: ["./index.html", "./src/**/*.jsx"],
      theme: {
        extend: {
          colors: {
            plum: "var(--plum)",
            mint: "var(--mint)",
            peach: "var(--peach)",
            lavender: "var(--lavender)",
          },
        },
      },
    },
    autoprefixer: {},
  },
};
