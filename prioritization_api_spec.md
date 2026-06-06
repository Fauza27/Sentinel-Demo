API Specs: Prioritization:

1. GET /api/prioritization/queue
   = Daftar mesin yang perlu maintenance diurutkan by priority score

Query Parameters: - page: Halaman (default: 1) - limit: Items per page (default: 20) - min_priority: Filter minimum priority score - business_impact: Filter by impact level

Returns: - priority_queue: Ranked list of machines - summary: Counts by urgency category

Request:
curl -X 'GET' \
 'https://predictive-maintenance-api-165078165032.us-central1.run.app/api/prioritization/recommendations' \
 -H 'accept: application/json' \
 -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJpbmppbCIsImV4cCI6MTc2NDg4MDA4NywidHlwZSI6ImFjY2VzcyJ9.EGnYtoBD4loIdB_t2qp_54v0sp0BZQ1QzMEHBntSKgM'

Response:
{
"status": "success",
"data": {
"priority_queue": [
{
"rank": 1,
"product_id": "M37029",
"type": "M",
"priority_score": 59.2,
"urgency_category": "THIS WEEK",
"business_impact_level": "High",
"metrics": {
"probability": 96.5026319026947,
"health_score": 62.88115445332633,
"remaining_useful_life": 1,
"production_output": 85
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 300000,
"total_estimated_cost": 5300000
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 168,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 2,
"product_id": "H57969",
"type": "H",
"priority_score": 45.4,
"urgency_category": "THIS WEEK",
"business_impact_level": "High",
"metrics": {
"probability": 95.85248827934265,
"health_score": 56.47590030939611,
"remaining_useful_life": 9,
"production_output": 70
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 600000,
"total_estimated_cost": 5600000
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 168,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 3,
"product_id": "L99298",
"type": "L",
"priority_score": 44.3,
"urgency_category": "THIS WEEK",
"business_impact_level": "High",
"metrics": {
"probability": 90.80063700675964,
"health_score": 48.513152774287576,
"remaining_useful_life": 21,
"production_output": 70
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 600000,
"total_estimated_cost": 5600000
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 168,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 4,
"product_id": "L28097",
"type": "L",
"priority_score": 38.9,
"urgency_category": "LOW PRIORITY",
"business_impact_level": "High",
"metrics": {
"probability": 77.40177512168884,
"health_score": 57.24216819281013,
"remaining_useful_life": 84,
"production_output": 70
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 600000,
"total_estimated_cost": 5600000
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 720,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 5,
"product_id": "M46072",
"type": "M",
"priority_score": 38.3,
"urgency_category": "LOW PRIORITY",
"business_impact_level": "High",
"metrics": {
"probability": 63.930076360702515,
"health_score": 45.23139789949582,
"remaining_useful_life": 635,
"production_output": 70
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 600000,
"total_estimated_cost": 5600000
},
"failure_prediction": {
"predicted_failure_type": "Heat Dissipation Failure",
"cascade_risk": 0.3,
"severity": "High"
},
"recommended_action_within_hours": 720,
"technician_required": "Thermal Specialist",
"spare_parts_availability": "Available"
},
{
"rank": 6,
"product_id": "H99533",
"type": "H",
"priority_score": 38.3,
"urgency_category": "LOW PRIORITY",
"business_impact_level": "Medium",
"metrics": {
"probability": 75.75651407241821,
"health_score": 39.30632411067185,
"remaining_useful_life": 61,
"production_output": 50
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 1000000,
"total_estimated_cost": 6000000
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 720,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 7,
"product_id": "L55622",
"type": "L",
"priority_score": 33.5,
"urgency_category": "LOW PRIORITY",
"business_impact_level": "High",
"metrics": {
"probability": 52.443450689315796,
"health_score": 57.71311849383919,
"remaining_useful_life": 316,
"production_output": 70
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 600000,
"total_estimated_cost": 5600000
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 720,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 8,
"product_id": "L15874",
"type": "L",
"priority_score": 33.4,
"urgency_category": "LOW PRIORITY",
"business_impact_level": "Low",
"metrics": {
"probability": 95.61181664466858,
"health_score": 51.08542077835166,
"remaining_useful_life": 14,
"production_output": 0
},
"cost_impact": {
"estimated_maintenance_cost": 10632001,
"estimated_production_loss": 2000000,
"total_estimated_cost": 12632001
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 720,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 9,
"product_id": "L36626",
"type": "L",
"priority_score": 33.3,
"urgency_category": "LOW PRIORITY",
"business_impact_level": "Low",
"metrics": {
"probability": 94.87040042877197,
"health_score": 52.07312252964418,
"remaining_useful_life": 16,
"production_output": 0
},
"cost_impact": {
"estimated_maintenance_cost": 18622538,
"estimated_production_loss": 2000000,
"total_estimated_cost": 20622538
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 720,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
},
{
"rank": 10,
"product_id": "M31642",
"type": "M",
"priority_score": 31.5,
"urgency_category": "LOW PRIORITY",
"business_impact_level": "High",
"metrics": {
"probability": 41.470032930374146,
"health_score": 71.44522555515137,
"remaining_useful_life": 1075,
"production_output": 85
},
"cost_impact": {
"estimated_maintenance_cost": 5000000,
"estimated_production_loss": 300000,
"total_estimated_cost": 5300000
},
"failure_prediction": {
"predicted_failure_type": "Power Failure",
"cascade_risk": 0.5,
"severity": "Critical"
},
"recommended_action_within_hours": 720,
"technician_required": "Electrical Engineer",
"spare_parts_availability": "Available"
}
],
"summary": {
"total_machines_needing_maintenance": 15,
"immediate_action_count": 0,
"today_action_count": 0,
"this_week_action_count": 3,
"low_priority_count": 7
},
"pagination": {
"current_page": 1,
"total_pages": 2,
"total_items": 15,
"items_per_page": 10
}
}
}

2. GET /api/prioritization/recommendations
   Rekomendasi smart untuk scheduling (ditampilkan di box atas)

Returns: - immediate: Machines needing action within 4 hours - today: Machines needing action within 24 hours - this_week: Machines needing action within 7 days

Request:
curl -X 'GET' \
 'https://predictive-maintenance-api-165078165032.us-central1.run.app/api/prioritization/recommendations' \
 -H 'accept: application/json' \
 -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJpbmppbCIsImV4cCI6MTc2NDg4MDA4NywidHlwZSI6ImFjY2VzcyJ9.EGnYtoBD4loIdB_t2qp_54v0sp0BZQ1QzMEHBntSKgM'

Response:
{
"status": "success",
"data": {
"immediate": {
"category": "IMMEDIATE (within 4 hours)",
"machines": [],
"total_cost": 0,
"total_downtime": 0,
"risk_level": "Critical"
},
"today": {
"category": "TODAY (within 24 hours)",
"machines": [],
"total_cost": 0,
"total_downtime": 0,
"risk_level": "High"
},
"this_week": {
"category": "THIS WEEK (within 7 days)",
"machines": [
"M37029",
"H57969",
"L99298"
],
"total_cost": 15000000,
"total_downtime": 12,
"risk_level": "Medium"
}
}
}

3. GET /api/prioritization/resources
   Ringkasan kebutuhan resource (teknisi, biaya, waktu)

Query Parameters: - machine_ids: Comma-separated list of machine IDs (optional)

Returns: - technicians_needed: List of required technicians - cost_summary: Total costs breakdown - time_summary: Total downtime and completion estimate - spare_parts_inventory: Parts availability

Request:
curl -X 'GET' \
 'https://predictive-maintenance-api-165078165032.us-central1.run.app/api/prioritization/resources?machine_ids=M37029' \
 -H 'accept: application/json' \
 -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJpbmppbCIsImV4cCI6MTc2NDg4MDA4NywidHlwZSI6ImFjY2VzcyJ9.EGnYtoBD4loIdB_t2qp_54v0sp0BZQ1QzMEHBntSKgM'

Response:
{
"status": "success",
"data": {
"technicians_needed": [
{
"skill": "Electrical Engineer",
"count_needed": 1,
"available": [
"Fajar Rahman",
"Gita Permata"
],
"assigned": 1,
"available_slots": 1
}
],
"cost_summary": {
"total_estimated_maintenance_cost": 5000000,
"total_parts_cost": 3250000,
"total_labor_cost": 1750000
},
"time_summary": {
"total_estimated_downtime": 4,
"total_working_hours": 4,
"estimated_completion_days": 0.2
},
"spare_parts_inventory": [
{
"part_name": "cooling_fan",
"needed": 3,
"available": 5,
"status": "Sufficient"
},
{
"part_name": "circuit_breaker",
"needed": 2,
"available": 2,
"status": "Limited"
},
{
"part_name": "cutting_tool",
"needed": 8,
"available": 4,
"status": "Insufficient"
}
]
}
}

4. GET /api/prioritization/distribution
   Distribusi mesin per kategori prioritas (untuk pie chart)

Returns: - distribution: List of categories with counts and percentages - total_machines: Total count

curl -X 'GET' \
 'https://predictive-maintenance-api-165078165032.us-central1.run.app/api/prioritization/distribution' \
 -H 'accept: application/json' \
 -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJpbmppbCIsImV4cCI6MTc2NDg4MDA4NywidHlwZSI6ImFjY2VzcyJ9.EGnYtoBD4loIdB_t2qp_54v0sp0BZQ1QzMEHBntSKgM'

{
"status": "success",
"data": {
"distribution": [
{
"category": "Critical",
"count": 0,
"percentage": 0,
"color": "ef4444"
},
{
"category": "High",
"count": 0,
"percentage": 0,
"color": "f97316"
},
{
"category": "Medium",
"count": 3,
"percentage": 20,
"color": "eab308"
},
{
"category": "Low",
"count": 12,
"percentage": 80,
"color": "3b82f6"
}
],
"total_machines": 15
}
}
