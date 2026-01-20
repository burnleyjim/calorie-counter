import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFoodLogs, useFoodLogSummary, useDeleteFoodLog } from "@/hooks/use-food-logs";
import { FoodSearchDialog } from "@/components/food-search-dialog";
import { getTodayDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function HomePage() {
  const { user, logout } = useAuth();
  const [date, setDate] = useState(getTodayDate());
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { data: logs = [], isLoading } = useFoodLogs(date);
  const { data: summary } = useFoodLogSummary(date);
  const deleteLog = useDeleteFoodLog();
  const { toast } = useToast();

  const dailyGoal = user?.dailyPointsGoal || 20;
  const pointsUsed = summary?.totalPoints || 0;
  const pointsRemaining = dailyGoal - pointsUsed;
  const progressPercentage = Math.min((pointsUsed / dailyGoal) * 100, 100);

  const handleDeleteLog = async (id: string) => {
    try {
      await deleteLog.mutateAsync({ id, logDate: date });
      toast({
        title: "Success",
        description: "Food log deleted",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete log",
        variant: "destructive",
      });
    }
  };

  const changeDate = (days: number) => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + days);
    setDate(newDate.toISOString().split("T")[0]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Points Tracker</h1>
            <p className="text-gray-600">Welcome back, {user?.username || user?.email}</p>
          </div>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Daily Progress</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => changeDate(-1)}>
                  ←
                </Button>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-40"
                />
                <Button variant="outline" size="sm" onClick={() => changeDate(1)}>
                  →
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Points Used</span>
                <span className={pointsRemaining < 0 ? "text-red-600 font-bold" : "text-gray-900"}>
                  {pointsUsed.toFixed(1)} / {dailyGoal}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    pointsRemaining < 0 ? "bg-red-600" : "bg-blue-600"
                  }`}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <p className="text-sm text-gray-600">
                {pointsRemaining >= 0 ? (
                  <>You have <span className="font-bold">{pointsRemaining.toFixed(1)} points</span> remaining</>
                ) : (
                  <>You're <span className="font-bold text-red-600">{Math.abs(pointsRemaining).toFixed(1)} points</span> over budget</>
                )}
              </p>
            </div>

            {summary && (
              <div className="grid grid-cols-4 gap-4 pt-4 border-t">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{summary.totalCalories}</p>
                  <p className="text-sm text-gray-600">Calories</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{summary.totalProtein.toFixed(1)}g</p>
                  <p className="text-sm text-gray-600">Protein</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{summary.totalCarbs.toFixed(1)}g</p>
                  <p className="text-sm text-gray-600">Carbs</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{summary.totalFat.toFixed(1)}g</p>
                  <p className="text-sm text-gray-600">Fat</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Today's Log</CardTitle>
            <Button onClick={() => setShowAddDialog(true)}>Add Food</Button>
          </CardHeader>
          <CardContent>
            {isLoading && <p className="text-center text-gray-600">Loading...</p>}
            {!isLoading && logs.length === 0 && (
              <p className="text-center text-gray-600 py-8">
                No foods logged yet. Click "Add Food" to get started!
              </p>
            )}
            <div className="space-y-2">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium">{log.foodName}</p>
                    <p className="text-sm text-gray-600">
                      {log.servings > 1 && `${log.servings}x `}
                      {log.servingSize} • {(log.calories * log.servings).toFixed(0)} cal • {(log.points * log.servings).toFixed(1)} pts
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right mr-4">
                      <p className="text-sm text-gray-600">
                        P: {(log.protein! * log.servings).toFixed(1)}g | C: {(log.carbs! * log.servings).toFixed(1)}g | F: {(log.fat! * log.servings).toFixed(1)}g
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteLog(log.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <FoodSearchDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        date={date}
      />
    </div>
  );
}
