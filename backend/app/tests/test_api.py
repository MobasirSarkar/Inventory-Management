import json

def test_health_check_endpoint(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data["status"] == "healthy"
    assert data["postgres"] == "healthy"
    assert data["valkey"] == "healthy"

def test_products_list_endpoint(client):
    response = client.get("/api/v1/products")
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data["success"] is True
    assert "items" in data["data"]
