import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { saveFinancialProfile, saveMacroSnapshot } from "@/lib/actions/setup.actions";

export default function FinanceSetupPage() {
    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold tracking-tight">Financial & Macro Setup</h1>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Financial Profile Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Your Financial Profile</CardTitle>
                        <CardDescription>
                            Update your personal finances to power the decision engine.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form action={saveFinancialProfile} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="monthlyIncome">Monthly Income ($)</Label>
                                <Input id="monthlyIncome" name="monthlyIncome" type="number" step="0.01" required placeholder="5000" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="monthlyExpenses">Monthly Expenses ($)</Label>
                                <Input id="monthlyExpenses" name="monthlyExpenses" type="number" step="0.01" required placeholder="3000" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="savings">Current Savings ($)</Label>
                                <Input id="savings" name="savings" type="number" step="0.01" required placeholder="15000" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="debt">Monthly Debt Payments ($)</Label>
                                <Input id="debt" name="debt" type="number" step="0.01" required placeholder="500" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="riskTolerance">Risk Tolerance Level</Label>
                                <Input id="riskTolerance" name="riskTolerance" type="text" required placeholder="e.g. low, medium, high" />
                            </div>
                            <Button type="submit" className="w-full">Save Profile</Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Macro Snapshot Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Macroeconomic Snapshot</CardTitle>
                        <CardDescription>
                            Manually override the current market and economic metrics.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form action={saveMacroSnapshot} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="inflationRate">Inflation Rate (%)</Label>
                                <Input id="inflationRate" name="inflationRate" type="number" step="0.01" required placeholder="3.2" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="interestRate">Interest Rate (%)</Label>
                                <Input id="interestRate" name="interestRate" type="number" step="0.01" required placeholder="5.25" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="marketVolatility">Market Volatility (%)</Label>
                                <Input id="marketVolatility" name="marketVolatility" type="number" step="0.01" required placeholder="1.8" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="gdpTrend">GDP Trend (%)</Label>
                                <Input id="gdpTrend" name="gdpTrend" type="number" step="0.01" required placeholder="2.1" />
                            </div>
                            <div className="flex items-center space-x-2 pt-2">
                                <Checkbox id="defensiveMode" name="defensiveMode" />
                                <Label htmlFor="defensiveMode" className="font-medium cursor-pointer">
                                    Force Defensive Mode
                                </Label>
                            </div>
                            <Button type="submit" className="w-full mt-4" variant="secondary">Record Snapshot</Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
