import { Router } from "express";
import { createCrudController } from "../controllers/crud.controller.js";

export const createCrudRoutes = (Model, searchableFields, writeGuard, populatePaths = "") => {
  const router = Router();
  const controller = createCrudController(Model, searchableFields, populatePaths);

  router.get("/", controller.list);
  router.post("/", writeGuard, controller.create);
  router.get("/:id", controller.get);
  router.patch("/:id", writeGuard, controller.update);
  router.delete("/:id", writeGuard, controller.remove);

  return router;
};
