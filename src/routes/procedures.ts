import { Hono } from "hono";
import supabase from "../lib/supabase.js";

const proceduresRoutes = new Hono();

// ============================================
// GET /api/procedures — list all with filters
// ============================================
proceduresRoutes.get("/api/procedures", async (c) => {
  try {
    const category = c.req.query("category");
    const status = c.req.query("status");
    const search = c.req.query("search");
    const page = Number(c.req.query("page")) || 1;
    const limit = Number(c.req.query("limit")) || 20;
    const offset = (page - 1) * limit;

    let query = supabase
      .from("procedures")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (category) query = query.eq("category", category);
    if (status) query = query.eq("status", status);
    if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

    const { data, error, count } = await query;

    if (error) throw error;

    return c.json({
      success: true,
      data,
      pagination: {
        page,
        perPage: limit,
        totalItems: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// GET /api/procedures/:id — get one
// ============================================
proceduresRoutes.get("/api/procedures/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { data, error } = await supabase
      .from("procedures")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    if (!data) return c.json({ success: false, error: "Procedure not found" }, 404);

    return c.json({ success: true, data });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// POST /api/procedures — create
// ============================================
proceduresRoutes.post("/api/procedures", async (c) => {
  try {
    const body = await c.req.json();
    const { title, description, category, status = "draft", steps = [], tags = [], created_by } = body;

    if (!title) return c.json({ success: false, error: "title is required" }, 400);

    const { data, error } = await supabase
      .from("procedures")
      .insert([{ title, description, category, status, steps, tags, created_by }])
      .select()
      .single();

    if (error) throw error;

    return c.json({ success: true, data, message: "Procedure created successfully" }, 201);
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// PUT /api/procedures/:id — update
// ============================================
proceduresRoutes.put("/api/procedures/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { title, description, category, status, steps, tags } = body;

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (category !== undefined) updates.category = category;
    if (status !== undefined) updates.status = status;
    if (steps !== undefined) updates.steps = steps;
    if (tags !== undefined) updates.tags = tags;

    const { data, error } = await supabase
      .from("procedures")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return c.json({ success: true, data, message: "Procedure updated successfully" });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// DELETE /api/procedures/:id — delete
// ============================================
proceduresRoutes.delete("/api/procedures/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { error } = await supabase.from("procedures").delete().eq("id", id);

    if (error) throw error;

    return c.json({ success: true, message: "Procedure deleted successfully" });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// POST /api/procedures/:id/execute — run if-then rules
// ============================================
proceduresRoutes.post("/api/procedures/:id/execute", async (c) => {
  try {
    const id = c.req.param("id");
    const context = await c.req.json(); // input context to evaluate against

    const { data: procedure, error } = await supabase
      .from("procedures")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    if (!procedure) return c.json({ success: false, error: "Procedure not found" }, 404);
    if (procedure.status !== "active") {
      return c.json({ success: false, error: "Procedure is not active" }, 400);
    }

    // Evaluate steps: execute each step and check conditions
    const results = (procedure.steps || []).map((step: any) => {
      const conditionMet = step.condition
        ? evaluateCondition(step.condition, context)
        : true;

      return {
        order: step.order,
        action: step.action,
        condition: step.condition || null,
        conditionMet,
        result: conditionMet ? step.result : "Skipped (condition not met)",
      };
    });

    return c.json({
      success: true,
      data: {
        procedureId: id,
        title: procedure.title,
        executedAt: new Date().toISOString(),
        context,
        results,
      },
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Simple condition evaluator for if-then rules
function evaluateCondition(condition: string, context: Record<string, any>): boolean {
  try {
    // Replace context vars in condition string e.g. "{{status}} == 'active'"
    const evaluated = condition.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const val = context[key];
      return typeof val === "string" ? `'${val}'` : String(val ?? "undefined");
    });
    // eslint-disable-next-line no-new-func
    return new Function(`return (${evaluated})`)();
  } catch {
    return false;
  }
}

export default proceduresRoutes;
