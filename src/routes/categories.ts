import { Hono } from "hono";
import supabase from "../lib/supabase.js";

const categoriesRoutes = new Hono();

// GET /api/categories
categoriesRoutes.get("/api/categories", async (c) => {
  try {
    const { data, error } = await supabase
      .from("procedure_categories")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw error;
    return c.json({ success: true, data });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// POST /api/categories
categoriesRoutes.post("/api/categories", async (c) => {
  try {
    const { name, description } = await c.req.json();
    if (!name) return c.json({ success: false, error: "name is required" }, 400);

    const { data, error } = await supabase
      .from("procedure_categories")
      .insert([{ name, description }])
      .select()
      .single();

    if (error) throw error;
    return c.json({ success: true, data, message: "Category created" }, 201);
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// PUT /api/categories/:id
categoriesRoutes.put("/api/categories/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { name, description } = await c.req.json();

    const { data, error } = await supabase
      .from("procedure_categories")
      .update({ name, description, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return c.json({ success: true, data, message: "Category updated" });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// DELETE /api/categories/:id
categoriesRoutes.delete("/api/categories/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { error } = await supabase.from("procedure_categories").delete().eq("id", id);

    if (error) throw error;
    return c.json({ success: true, message: "Category deleted" });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

export default categoriesRoutes;
