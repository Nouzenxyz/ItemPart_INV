import { db } from './db';

// Classify physical stock lines before grouping by part, so shortages never
// cancel out inventory at another location.
export const dashboard = db.transaction(() => {
  const totals = db.prepare(`
    SELECT COUNT(DISTINCT part_code COLLATE NOCASE) AS parts,
      COUNT(*) AS lines,
      COALESCE(SUM(MAX(quantity, 0)), 0) AS available,
      COALESCE(SUM(MAX(-quantity, 0)), 0) AS debtUnits,
      COUNT(*) FILTER (WHERE quantity < 0) AS debt,
      COUNT(*) FILTER (WHERE quantity = 0) AS zero,
      COUNT(*) FILTER (WHERE quantity > 0 AND quantity <= min_stock) AS low,
      COUNT(*) FILTER (WHERE quantity > min_stock) AS healthy,
      (SELECT COUNT(*) FROM service_jobs WHERE status='OPEN') AS repairs,
      (SELECT COUNT(*) FROM restock_orders WHERE status IN ('ORDERED','PARTIAL')) AS orders
    FROM items WHERE archived = 0
  `).get();
  // Fill quiet days using the server's local calendar, just like movement timestamps.
  const days = db.prepare(`
    WITH RECURSIVE calendar(day) AS (
      SELECT date('now','localtime','-29 days')
      UNION ALL SELECT date(day,'+1 day') FROM calendar WHERE day < date('now','localtime')
    ), daily AS (
      SELECT date(created_at) AS day,
        SUM(CASE WHEN type='IN' THEN qty_change ELSE 0 END) AS received,
        SUM(CASE WHEN type='OUT' THEN -qty_change ELSE 0 END) AS issued
      FROM movements
      WHERE created_at >= date('now','localtime','-29 days') AND type IN ('IN','OUT')
      GROUP BY date(created_at)
    )
    SELECT day, COALESCE(received,0) AS received, COALESCE(issued,0) AS issued
    FROM calendar LEFT JOIN daily USING(day) ORDER BY day
  `).all();
  return { totals, days };
});
