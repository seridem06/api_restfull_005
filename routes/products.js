// routes/products.js

const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const productsPath = path.join(__dirname, "../data/products.json");
const categoriesPath = path.join(__dirname, "../data/categories.json");

const readProducts = () => JSON.parse(fs.readFileSync(productsPath, "utf-8"));
const writeProducts = (data) => fs.writeFileSync(productsPath, JSON.stringify(data, null, 2));
const readCategories = () => JSON.parse(fs.readFileSync(categoriesPath, "utf-8"));

// Validar producto
function validateProduct(body, next) {
  const { nombre, precio, categoriaId } = body;
  const categories = readCategories();

  if (!nombre || nombre.trim() === "") {
    const err = new Error("El campo 'nombre' es obligatorio y no puede estar vacío");
    err.status = 400;
    return next(err);
  }
  if (!precio || isNaN(precio) || Number(precio) <= 0) {
    const err = new Error("El campo 'precio' debe ser un número mayor a 0");
    err.status = 400;
    return next(err);
  }
  if (!categoriaId) {
    const err = new Error("El campo 'categoriaId' es obligatorio");
    err.status = 400;
    return next(err);
  }
  const categoryExists = categories.find((c) => c.id === parseInt(categoriaId));
  if (!categoryExists) {
    const err = new Error(`La categoría con id ${categoriaId} no existe`);
    err.status = 400;
    return next(err);
  }
  return true;
}

// GET /productos - Listar con filtros, paginación y búsqueda
router.get("/", (req, res) => {
  let products = readProducts();

  // Filtrar por categoriaId
  if (req.query.categoriaId) {
    products = products.filter(
      (p) => p.categoriaId === parseInt(req.query.categoriaId)
    );
  }

  // Búsqueda por nombre
  if (req.query.q) {
    const q = req.query.q.toLowerCase();
    products = products.filter((p) => p.nombre.toLowerCase().includes(q));
  }

  // Paginación
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || products.length;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const total = products.length;
  const paginated = products.slice(startIndex, endIndex);

  res.json({
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: paginated,
  });
});

// GET /productos/:id - Obtener uno
router.get("/:id", (req, res, next) => {
  const products = readProducts();
  const product = products.find((p) => p.id === parseInt(req.params.id));
  if (!product) {
    const err = new Error("Producto no encontrado");
    err.status = 404;
    return next(err);
  }
  res.json(product);
});

// POST /productos - Crear
router.post("/", (req, res, next) => {
  const valid = validateProduct(req.body, next);
  if (!valid) return;

  const products = readProducts();
  const newProduct = {
    id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
    nombre: req.body.nombre.trim(),
    precio: Number(req.body.precio),
    categoriaId: parseInt(req.body.categoriaId),
  };

  products.push(newProduct);
  writeProducts(products);
  res.status(201).json(newProduct);
});

// PUT /productos/:id - Actualizar
router.put("/:id", (req, res, next) => {
  const valid = validateProduct(req.body, next);
  if (!valid) return;

  const products = readProducts();
  const index = products.findIndex((p) => p.id === parseInt(req.params.id));

  if (index === -1) {
    const err = new Error("Producto no encontrado");
    err.status = 404;
    return next(err);
  }

  products[index] = {
    ...products[index],
    nombre: req.body.nombre.trim(),
    precio: Number(req.body.precio),
    categoriaId: parseInt(req.body.categoriaId),
  };

  writeProducts(products);
  res.json(products[index]);
});

// DELETE /productos/:id - Eliminar
router.delete("/:id", (req, res, next) => {
  const products = readProducts();
  const index = products.findIndex((p) => p.id === parseInt(req.params.id));

  if (index === -1) {
    const err = new Error("Producto no encontrado");
    err.status = 404;
    return next(err);
  }

  const deleted = products.splice(index, 1);
  writeProducts(products);
  res.json({ mensaje: "Producto eliminado", producto: deleted[0] });
});

module.exports = router;