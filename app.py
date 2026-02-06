def as_rate(r: float) -> float:
    return r / 100.0 if r > 1 else r

def main():
    print("Life Cycle Cost (LCC) Calculator\n")

    initial_cost = float(input("Initial cost (SEK): "))
    area = float(input("Area BTA (m²): "))
    lifespan_n = int(input("Lifespan (years): "))
    discount_rate_r = float(input("Discount rate (0.03 or 3): "))

    energy_use = float(input("Annual energy use (kWh/m²/year): "))
    co2_emission = float(input("Annual CO₂ (kgCO₂e/m²/year): "))

    energy_price = float(input("Energy price (SEK/kWh): "))
    operation_cost = float(input("Operation cost (SEK/m²/year): "))
    maintenance_repair = float(input("Maintenance+repair (SEK/m²/year): "))
    co2_factor = float(input("CO₂ factor (SEK/kgCO₂e): "))
    decommissioning_rate = float(input("Decommissioning rate (0.10 = 10%): "))

    if area <= 0 or lifespan_n <= 0:
        raise ValueError("Area must be > 0 and lifespan must be > 0")

    r = as_rate(discount_rate_r)
    if r < 0:
        raise ValueError("Discount rate must be >= 0")

    pvf = lifespan_n if r == 0 else (1 - (1 + r) ** (-lifespan_n)) / r

    energy_cost_year = energy_use * area * energy_price
    operation_cost_year = operation_cost * area
    maintenance_cost_year = maintenance_repair * area
    environmental_cost_year = co2_emission * area * co2_factor
    annual_costs = energy_cost_year + operation_cost_year + maintenance_cost_year + environmental_cost_year

    decommissioning_cost = initial_cost * decommissioning_rate
    pv_decommissioning = decommissioning_cost if r == 0 else decommissioning_cost / ((1 + r) ** lifespan_n)

    lcc = initial_cost + pvf * annual_costs + pv_decommissioning

    print("\n--- Results ---")
    print(f"PVF: {pvf:.6f}")
    print(f"Annual costs: {annual_costs:,.2f} SEK/year")
    print(f"PV decommissioning: {pv_decommissioning:,.2f} SEK")
    print(f"TOTAL LCC (PV): {lcc:,.2f} SEK")

if __name__ == "__main__":
    main()


