import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useFoods, useCreateFood } from "@/hooks/use-foods";
import { useCreateFoodLog } from "@/hooks/use-food-logs";
import { calculatePoints } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface FoodSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
}

export function FoodSearchDialog({ open, onOpenChange, date }: FoodSearchDialogProps) {
  const [search, setSearch] = useState("");
  const [showCustomForm, setShowCustomForm] = useState(false);
  const { data: foods = [], isLoading } = useFoods(search);
  const createFood = useCreateFood();
  const createLog = useCreateFoodLog();
  const { toast } = useToast();

  const [customFood, setCustomFood] = useState({
    name: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    servingSize: "1 serving",
  });

  const handleAddFood = async (food: { name: string; calories: number; points: number; protein?: number; carbs?: number; fat?: number; servingSize?: string }) => {
    try {
      await createLog.mutateAsync({
        foodName: food.name,
        calories: food.calories,
        points: food.points,
        protein: food.protein || 0,
        carbs: food.carbs || 0,
        fat: food.fat || 0,
        servingSize: food.servingSize || "1 serving",
        servings: 1,
        logDate: date,
      });

      toast({
        title: "Success",
        description: `Added ${food.name} to your log`,
      });

      onOpenChange(false);
      setSearch("");
      setShowCustomForm(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add food",
        variant: "destructive",
      });
    }
  };

  const handleCreateCustomFood = async () => {
    const calories = parseInt(customFood.calories);
    if (!customFood.name || isNaN(calories)) {
      toast({
        title: "Error",
        description: "Please enter a name and calories",
        variant: "destructive",
      });
      return;
    }

    try {
      const points = calculatePoints(calories);
      const newFood = await createFood.mutateAsync({
        name: customFood.name,
        calories,
        points,
        protein: parseFloat(customFood.protein) || 0,
        carbs: parseFloat(customFood.carbs) || 0,
        fat: parseFloat(customFood.fat) || 0,
        servingSize: customFood.servingSize || "1 serving",
        isCustom: true,
      });

      await handleAddFood({
        name: newFood.name,
        calories: newFood.calories,
        points: newFood.points,
        protein: newFood.protein ?? 0,
        carbs: newFood.carbs ?? 0,
        fat: newFood.fat ?? 0,
        servingSize: newFood.servingSize ?? "1 serving",
      });
      setCustomFood({
        name: "",
        calories: "",
        protein: "",
        carbs: "",
        fat: "",
        servingSize: "1 serving",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create food",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Food</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {!showCustomForm ? (
            <>
              <div>
                <Label>Search your foods</Label>
                <Input
                  placeholder="Search foods..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
                {!isLoading && foods.length === 0 && (
                  <p className="text-sm text-muted-foreground">No foods found. Create a custom food below.</p>
                )}
                {foods.map((food) => (
                  <div
                    key={food.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer"
                    onClick={() => handleAddFood({
                      name: food.name,
                      calories: food.calories,
                      points: food.points,
                      protein: food.protein ?? 0,
                      carbs: food.carbs ?? 0,
                      fat: food.fat ?? 0,
                      servingSize: food.servingSize ?? "1 serving",
                    })}
                  >
                    <div>
                      <p className="font-medium">{food.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {food.calories} cal • {food.points} pts • {food.servingSize}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">Add</Button>
                  </div>
                ))}
              </div>

              <Button variant="outline" className="w-full" onClick={() => setShowCustomForm(true)}>
                Create Custom Food
              </Button>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Food Name</Label>
                <Input
                  id="name"
                  value={customFood.name}
                  onChange={(e) => setCustomFood({ ...customFood, name: e.target.value })}
                  placeholder="e.g., Chicken Breast"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="calories">Calories *</Label>
                  <Input
                    id="calories"
                    type="number"
                    value={customFood.calories}
                    onChange={(e) => setCustomFood({ ...customFood, calories: e.target.value })}
                    placeholder="200"
                  />
                </div>
                <div>
                  <Label htmlFor="servingSize">Serving Size</Label>
                  <Input
                    id="servingSize"
                    value={customFood.servingSize}
                    onChange={(e) => setCustomFood({ ...customFood, servingSize: e.target.value })}
                    placeholder="100g"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="protein">Protein (g)</Label>
                  <Input
                    id="protein"
                    type="number"
                    value={customFood.protein}
                    onChange={(e) => setCustomFood({ ...customFood, protein: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="carbs">Carbs (g)</Label>
                  <Input
                    id="carbs"
                    type="number"
                    value={customFood.carbs}
                    onChange={(e) => setCustomFood({ ...customFood, carbs: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="fat">Fat (g)</Label>
                  <Input
                    id="fat"
                    type="number"
                    value={customFood.fat}
                    onChange={(e) => setCustomFood({ ...customFood, fat: e.target.value })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleCreateCustomFood} className="flex-1">
                  Save & Add to Log
                </Button>
                <Button variant="outline" onClick={() => setShowCustomForm(false)}>
                  Back
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
