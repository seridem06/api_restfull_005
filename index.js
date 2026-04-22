const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = 3000;

// 1. Middleware
app.use(express.json());
app.use(cors());

// 2. Rutas
app.get("/", (req, res) => {
  res.send("¡Bienvenido a la API RESTful!");
});

const productRoutes = require("./routes/products");
const categoryRoutes = require("./routes/categories");

app.use("/productos", productRoutes);
app.use("/categorias", categoryRoutes);

// 3. Manejo centralizado de errores 
app.use(errorHandler);

// 4. Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});