import { useEffect, useState } from "react";
import Form from "next/form";
import { addRecipeToShoppingList } from "@/actions/shopping-lists";
import { useRouter } from "next/navigation";
import { Recipe } from "@/types/recipe";
import { SubmitButton } from "@/components/templates/submit-button";
import { MultiplierPicker } from "../ingredient-multiplier";

interface AddToShoppingListPopupProps {
  closePopup: () => void;
  recipe: Recipe;
  onAdded?: () => void | Promise<void>;
}

export const AddToShoppingListPopup = ({
  closePopup,
  recipe,
  onAdded,
}: AddToShoppingListPopupProps) => {
  const router = useRouter();
  const ingredients = recipe.ingredients;

  const [selectedIngredientIds, setSelectedIngredientIds] = useState(
    () => new Set(ingredients.map((ingredient) => ingredient.id)),
  );
  const [allSelected, setAllSelected] = useState(true);
  const [multiplier, setMultiplier] = useState(1);

  useEffect(() => {
    const ingredientIds = ingredients.map((ingredient) => ingredient.id);
    setSelectedIngredientIds(new Set(ingredientIds));
    setAllSelected(ingredientIds.length > 0);
  }, [ingredients]);

  useEffect(() => {
    setAllSelected(
      ingredients.length > 0 &&
        selectedIngredientIds.size === ingredients.length,
    );
  }, [ingredients.length, selectedIngredientIds]);

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIngredientIds(new Set());
      setAllSelected(false);
      return;
    }

    setSelectedIngredientIds(
      new Set(ingredients.map((ingredient) => ingredient.id)),
    );
    setAllSelected(true);
  };

  const toggleIngredient = (id: number) => {
    setSelectedIngredientIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  async function handleAdd(formData: FormData) {
    const continueToList = formData.get("continueToList") === "on";
    await addRecipeToShoppingList(formData);
    await onAdded?.();
    if (continueToList) {
      router.push("/list");
      return;
    }
    closePopup();
  }

  return (
    <Form action={handleAdd} className="text-gray-900">
      <div className="flex p-2 justify-between space-x-2 items-center">
        <input type="hidden" name="multiplier" value={multiplier} />
        <label
          htmlFor="selectAllCheck"
          className="border border-gray-200 rounded-xl p-2 space-x-2 items-center"
        >
          <span>Select All</span>
          <input
            id="selectAllCheck"
            type="checkbox"
            checked={allSelected}
            onChange={toggleSelectAll}
          />
        </label>
        <div className="flex flex-col h-full">
          <MultiplierPicker
            multiplier={multiplier}
            setMultiplier={setMultiplier}
          />
        </div>
        <label
          htmlFor="continueToList"
          className="border border-gray-200 rounded-xl p-2 space-x-2"
        >
          <span>Continue to shopping list?</span>
          <input id="continueToList" name="continueToList" type="checkbox" />
        </label>
      </div>
      <hr className="h-0.5 bg-black" />
      <ul className="mt-4 divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
        {ingredients.map((ingredient) => {
          const ingredientCheckboxId = `ingredient-${ingredient.id}`;
          const isChecked = selectedIngredientIds.has(ingredient.id);

          return (
            <li key={ingredient.id}>
              <label
                htmlFor={ingredientCheckboxId}
                className="flex justify-between items-center p-3.5 hover:bg-gray-50 transition space-x-2"
              >
                <input
                  id={ingredientCheckboxId}
                  name="ingredientIds"
                  type="checkbox"
                  value={ingredient.id}
                  checked={isChecked}
                  onChange={() => toggleIngredient(ingredient.id)}
                />
                <span className="font-medium text-gray-900">
                  {ingredient.item.name}
                </span>
                <span className="bg-gray-100 text-gray-700 text-sm font-semibold px-3 py-1 rounded-md border border-gray-200">
                  {!!ingredient.standardQuantity
                    ? parseFloat(
                        (ingredient.standardQuantity * multiplier).toFixed(4),
                      )
                    : ingredient.quantity}{" "}
                  {ingredient.unit}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-0 mt-4 flex flex-col sm:flex-row-reverse sm:justify-start flex-wrap justify-end gap-3 bg-white p-4">
        <SubmitButton
          text="Add Selected"
          disabledText="Adding..."
          disabled={selectedIngredientIds.size < 1}
        />
        <button
          type="button"
          onClick={closePopup}
          className="rounded-lg bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition"
        >
          Cancel
        </button>
      </div>
    </Form>
  );
};
