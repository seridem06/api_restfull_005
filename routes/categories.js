// routes/categories.js

const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../data/categories.json");

const readCategories = () => JSON.parse(fs.readFileSync(filePath, "utf-8"));
const writeCategories = (data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

// GET /categorias - Listar todas
router.get("/", (req, res) => {
  const categories = readCategories();
  res.json(categories);
});

// GET /categorias/:id - Obtener una
router.get("/:id", (req, res, next) => {
  const categories = readCategories();
  const category = categories.find((c) => c.id === parseInt(req.params.id));
  if (!category) {
    const err = new Error("Categoría no encontrada");
    err.status = 404;
    return next(err);
  }
  res.json(category);
});

// POST /categorias - Crear
router.post("/", (req, res, next) => {
  const { nombre } = req.body;

  if (!nombre || nombre.trim() === "") {
    const err = new Error("El campo 'nombre' es obligatorio y no puede estar vacío");
    err.status = 400;
    return next(err);
  }

  const categories = readCategories();
  const newCategory = {
    id: categories.length > 0 ? Math.max(...categories.map((c) => c.id)) + 1 : 1,
    nombre: nombre.trim(),
  };

  categories.push(newCategory);
  writeCategories(categories);
  res.status(201).json(newCategory);
});

// PUT /categorias/:id - Actualizar
router.put("/:id", (req, res, next) => {
  const { nombre } = req.body;

  if (!nombre || nombre.trim() === "") {
    const err = new Error("El campo 'nombre' es obligatorio y no puede estar vacío");
    err.status = 400;
    return next(err);
  }

  const categories = readCategories();
  const index = categories.findIndex((c) => c.id === parseInt(req.params.id));

  if (index === -1) {
    const err = new Error("Categoría no encontrada");
    err.status = 404;
    return next(err);
  }

  categories[index].nombre = nombre.trim();
  writeCategories(categories);
  res.json(categories[index]);
});

// DELETE /categorias/:id - Eliminar
router.delete("/:id", (req, res, next) => {
  const categories = readCategories();
  const index = categories.findIndex((c) => c.id === parseInt(req.params.id));

  if (index === -1) {
    const err = new Error("Categoría no encontrada");
    err.status = 404;
    return next(err);
  }

  const deleted = categories.splice(index, 1);
  writeCategories(categories);
  res.json({ mensaje: "Categoría eliminada", categoria: deleted[0] });
});

module.exports = router;