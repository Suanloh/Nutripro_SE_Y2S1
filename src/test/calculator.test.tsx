import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StoreProvider } from "@/lib/store";
import { Calculate } from "@/routes/calculate";

function renderCalculator() {
  return render(
    <StoreProvider>
      <Calculate />
    </StoreProvider>,
  );
}

function fill(dish: string, price: string, protein: string) {
  fireEvent.change(screen.getByLabelText(/^Dish/i), { target: { value: dish } });
  fireEvent.change(screen.getByLabelText(/^Price/i), { target: { value: price } });
  fireEvent.change(screen.getByLabelText(/^Protein/i), { target: { value: protein } });
}

describe("Cost per gram calculator", () => {
  it("shows the cost per gram, nutrient density breakdown and efficiency rank for valid input", () => {
    renderCalculator();
    fill("Chicken Rice", "6.50", "28");

    fireEvent.click(screen.getByRole("button", { name: "Calculate Cost/Protein" }));

    expect(screen.getByText("RM 0.23")).toBeInTheDocument();
    expect(screen.getByText("4.3 g")).toBeInTheDocument();
    expect(screen.getByText("Nutrient density breakdown")).toBeInTheDocument();
    expect(screen.getByText(/Better value than \d+ of \d+ campus dishes/)).toBeInTheDocument();
  });

  it("rejects zero or negative price and protein values without showing a result", () => {
    renderCalculator();
    fill("Chicken Rice", "0.00", "28");
    fireEvent.click(screen.getByRole("button", { name: "Calculate Cost/Protein" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid positive price and protein value.");
    expect(screen.queryByText("Nutrient density breakdown")).not.toBeInTheDocument();

    fill("Chicken Rice", "6.50", "0");
    fireEvent.click(screen.getByRole("button", { name: "Calculate Cost/Protein" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid positive price and protein value.");

    fill("Chicken Rice", "-6.50", "-28");
    fireEvent.click(screen.getByRole("button", { name: "Calculate Cost/Protein" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid positive price and protein value.");
  });
});
