import { useNavigate } from "@tanstack/react-router";

import { eateryName } from "@/lib/mock-data";
import { costPerGram, proteinPerRM, rm } from "@/lib/nutrition";
import { useStore } from "@/lib/store";

import { Block, Btn, Micro, Num, Sheet } from "./ui";

export function DishDetail() {
  const { state, dishId, setDishId, addMeal } = useStore();
  const navigate = useNavigate();
  const dish = state.dishes.find((d) => d.id === dishId);
  if (!dish) return null;
  const close = () => setDishId(null);
  const tags = [dish.halal ? "Halal" : "Not halal-certified", dish.vegetarian ? "Vegetarian" : null, dish.protein >= 25 ? "High protein" : null].filter(
    (t): t is string => t !== null,
  );

  return (
    <Sheet title="Meal detail" tone="blue" onClose={close}>
      <Block tone="white">
        <Micro>{eateryName(dish.eateryId)}</Micro>
        <h3 className="mt-1 text-2xl font-bold leading-tight">{dish.name}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((t) => (
            <span key={t} className="micro border-2 border-foreground px-2 py-1">{t}</span>
          ))}
          {dish.soldOut ? <span className="micro border-2 border-foreground bg-destructive px-2 py-1 text-destructive-foreground">Sold out</span> : null}
        </div>
      </Block>
      <div className="grid grid-cols-2 border-b-2 border-foreground">
        <div className="border-r-2 border-foreground bg-alert p-4">
          <Micro>Price</Micro>
          <Num className="text-4xl">{rm(dish.price)}</Num>
        </div>
        <div className="bg-campus p-4 text-campus-foreground">
          <Micro>Cost per gram of protein</Micro>
          <Num className="text-4xl">{rm(costPerGram(dish.price, dish.protein))}</Num>
          <span className="micro">/g</span>
        </div>
      </div>
      <div className="grid grid-cols-2">
        <div className="border-b-2 border-r-2 border-foreground bg-foreground p-4 text-background">
          <Micro>Calories</Micro>
          <Num className="text-4xl">{dish.kcal}</Num> <span className="micro">kcal</span>
        </div>
        <div className="border-b-2 border-foreground bg-primary p-4">
          <Micro>Protein</Micro>
          <Num className="text-4xl">{dish.protein}</Num> <span className="micro">g</span>
        </div>
        <div className="border-b-2 border-r-2 border-foreground bg-campus p-4 text-campus-foreground">
          <Micro>Carbs</Micro>
          <Num className="text-4xl">{dish.carbs}</Num> <span className="micro">g</span>
        </div>
        <div className="border-b-2 border-foreground bg-streak p-4">
          <Micro>Fat</Micro>
          <Num className="text-4xl">{dish.fats}</Num> <span className="micro">g</span>
        </div>
      </div>
      <Block tone="cream">
        <p className="text-sm font-medium">
          {proteinPerRM(dish.price, dish.protein).toFixed(1)} g protein and {Math.round(dish.kcal / dish.price)} kcal for every Ringgit · {dish.fiber} g fiber.
          Macros are estimates.
        </p>
        <Btn
          tone="green"
          className="mt-4 w-full"
          disabled={dish.soldOut}
          onClick={() => {
            addMeal({
              type: dish.type, name: dish.name, place: eateryName(dish.eateryId),
              kcal: dish.kcal, protein: dish.protein, carbs: dish.carbs, fats: dish.fats, fiber: dish.fiber, price: dish.price,
            });
            close();
            void navigate({ to: "/home" });
          }}
        >
          Quick log this meal
        </Btn>
      </Block>
    </Sheet>
  );
}
