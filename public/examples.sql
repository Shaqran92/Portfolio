-- Standalone examples. Run the matching query on your own MySQL import.
-- Global Superstore
SELECT Category, SUM(Sales) AS sales, SUM(Profit) AS profit
FROM global_superstore.superstore GROUP BY Category ORDER BY sales DESC;

-- Brazilian commerce orders
SELECT ROUND(AVG(DATEDIFF(order_delivered_customer_date, order_purchase_timestamp)),1) AS mean_days
FROM orders WHERE order_delivered_customer_date IS NOT NULL;

-- Import the IBM HR Employee Attrition CSV as hr.
SELECT COUNT(*) AS employees, SUM(Attrition='Yes') AS departures,
       ROUND(100*AVG(Attrition='Yes'),1) AS attrition_percent
FROM hr WHERE Attrition IN ('Yes','No');
