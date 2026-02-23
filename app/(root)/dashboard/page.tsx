import { getFinancialDashboardData } from '@/lib/actions/decision-engine.actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ShieldAlert, Activity } from 'lucide-react';

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
    const data = await getFinancialDashboardData();

    if (!data || ('error' in data && data.error)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] p-8">
                <h2 className="text-xl font-semibold mb-2">No Financial Data Available</h2>
                <p className="text-muted-foreground">
                    {data && 'error' in data ? data.error : "Please complete your financial profile to view the dashboard."}
                </p>
                {process.env.NODE_ENV === "development" && (
                    <div className="mt-8 p-4 bg-muted text-sm rounded-md border text-center">
                        <p className="font-semibold mb-1">Developer Notice</p>
                        <p>Check terminal logs for DB Connection, Session User ID, and Profile Match.</p>
                        <p className="mt-2 text-muted-foreground">Remove debug logs in decision-engine.actions.ts once resolved.</p>
                    </div>
                )}
            </div>
        );
    }

    const { health, macro } = data;

    // Risk Badge Logic
    let riskColor = "bg-green-500 hover:bg-green-600";
    let riskLabel = "Stable";

    if (health.score < 40) {
        riskColor = "bg-destructive hover:bg-destructive/90";
        riskLabel = "Risk Zone";
    } else if (health.score < 70) {
        riskColor = "bg-yellow-500 hover:bg-yellow-600";
        riskLabel = "Moderate";
    }

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Financial Dashboard</h1>

            {macro.defensiveMode && (
                <div className="bg-destructive/15 text-destructive border border-destructive p-4 rounded-md flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                        <h3 className="font-semibold text-lg">Crisis Banner - Defensive Mode Active</h3>
                        <p className="text-sm mt-1">
                            High inflation ({macro.inflationRate}%) and market volatility ({macro.marketVolatility.toFixed(2)}%) detected.
                            Your financial health score has been conservatively adjusted. We recommend increasing your savings buffer and avoiding large debt acquisitions.
                        </p>
                    </div>
                </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Financial Health Score</CardTitle>
                        <Activity className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{health.score}<span className="text-2xl text-muted-foreground">/100</span></div>
                        <p className="text-sm text-muted-foreground mt-2">Overall financial resilience</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Risk Status</CardTitle>
                        <AlertCircle className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="flex flex-col justify-center gap-2">
                        <div>
                            <Badge className={`${riskColor} text-white px-3 py-1 text-sm pointer-events-none`}>
                                {riskLabel}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">Based on DTI and Savings Buffer</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Key Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Debt-to-Income</span>
                                <span className="text-sm font-medium">{(health.dti * 100).toFixed(1)}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Emergency Fund</span>
                                <span className="text-sm font-medium">{health.emergencyMonths} mos</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
