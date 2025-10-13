"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ToastService, showToast } from "@/services/toast-service"
import { CheckCircle2, XCircle, AlertCircle, Info, Loader2, Trash2, Edit, Plus } from "lucide-react"

export function ToastDemo() {
  const handlePromiseToast = async () => {
    const promise = new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() > 0.5) {
          resolve("Task created successfully!");
        } else {
          reject(new Error("Failed to create task"));
        }
      }, 2000);
    });

    ToastService.promise(promise, {
      loading: "Creating task...",
      success: (data) => `Task created: ${data}`,
      error: (error) => `Error: ${error.message}`,
      description: "This is a promise-based toast example"
    });
  };

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            Professional Toast System Demo
          </CardTitle>
          <CardDescription>
            Showcase of the professional toast notifications using Sonner with Shadcn UI components
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Success Toasts */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-green-700">Success Toasts</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => showToast.taskCreated("Sample Task")}
                className="border-green-200 hover:bg-green-50"
              >
                <Plus className="mr-2 h-4 w-4 text-green-600" />
                Task Created
              </Button>
              <Button
                variant="outline"
                onClick={() => showToast.taskUpdated("Sample Task")}
                className="border-green-200 hover:bg-green-50"
              >
                <Edit className="mr-2 h-4 w-4 text-green-600" />
                Task Updated
              </Button>
              <Button
                variant="outline"
                onClick={() => showToast.loginSuccess("John Doe")}
                className="border-green-200 hover:bg-green-50"
              >
                <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                Login Success
              </Button>
            </div>
          </div>

          {/* Error Toasts */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-red-700">Error Toasts</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => showToast.apiError("Failed to connect to server")}
                className="border-red-200 hover:bg-red-50"
              >
                <XCircle className="mr-2 h-4 w-4 text-red-600" />
                API Error
              </Button>
              <Button
                variant="outline"
                onClick={() => showToast.networkError()}
                className="border-red-200 hover:bg-red-50"
              >
                <XCircle className="mr-2 h-4 w-4 text-red-600" />
                Network Error
              </Button>
              <Button
                variant="outline"
                onClick={() => showToast.loginError("Invalid credentials")}
                className="border-red-200 hover:bg-red-50"
              >
                <XCircle className="mr-2 h-4 w-4 text-red-600" />
                Login Error
              </Button>
            </div>
          </div>

          {/* Warning Toasts */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-yellow-700">Warning Toasts</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => showToast.validationError("Please fill in all required fields")}
                className="border-yellow-200 hover:bg-yellow-50"
              >
                <AlertCircle className="mr-2 h-4 w-4 text-yellow-600" />
                Validation Error
              </Button>
              <Button
                variant="outline"
                onClick={() => ToastService.warning({
                  title: "Session Expiring",
                  description: "Your session will expire in 5 minutes. Please save your work.",
                  action: {
                    label: "Extend",
                    onClick: () => console.log("Session extended")
                  }
                })}
                className="border-yellow-200 hover:bg-yellow-50"
              >
                <AlertCircle className="mr-2 h-4 w-4 text-yellow-600" />
                Session Warning
              </Button>
            </div>
          </div>

          {/* Info Toasts */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-blue-700">Info Toasts</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => showToast.logoutSuccess()}
                className="border-blue-200 hover:bg-blue-50"
              >
                <Info className="mr-2 h-4 w-4 text-blue-600" />
                Logout Success
              </Button>
              <Button
                variant="outline"
                onClick={() => ToastService.info({
                  title: "New Feature Available",
                  description: "Check out our new task management features in the dashboard.",
                  action: {
                    label: "Learn More",
                    onClick: () => console.log("Navigate to features")
                  }
                })}
                className="border-blue-200 hover:bg-blue-50"
              >
                <Info className="mr-2 h-4 w-4 text-blue-600" />
                Feature Info
              </Button>
            </div>
          </div>

          {/* Loading Toasts */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-blue-700">Loading Toasts</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  const loadingToast = showToast.loading("Processing your request...");
                  setTimeout(() => ToastService.dismiss(loadingToast), 3000);
                }}
                className="border-blue-200 hover:bg-blue-50"
              >
                <Loader2 className="mr-2 h-4 w-4 text-blue-600" />
                Loading Toast
              </Button>
              <Button
                variant="outline"
                onClick={handlePromiseToast}
                className="border-blue-200 hover:bg-blue-50"
              >
                <Loader2 className="mr-2 h-4 w-4 text-blue-600" />
                Promise Toast
              </Button>
            </div>
          </div>

          {/* Custom Toasts */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-700">Custom Toasts</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => ToastService.custom({
                  title: "Custom Notification",
                  description: "This is a custom styled toast with full control.",
                  type: "info",
                  action: {
                    label: "Custom Action",
                    onClick: () => console.log("Custom action clicked")
                  }
                })}
                className="border-gray-200 hover:bg-gray-50"
              >
                Custom Toast
              </Button>
              <Button
                variant="outline"
                onClick={() => showToast.taskDeleted("Sample Task")}
                className="border-red-200 hover:bg-red-50"
              >
                <Trash2 className="mr-2 h-4 w-4 text-red-600" />
                Task Deleted
              </Button>
            </div>
          </div>

          {/* Toast Controls */}
          <div className="space-y-3 pt-4 border-t">
            <h3 className="text-lg font-semibold text-gray-700">Toast Controls</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => ToastService.dismissAll()}
                className="border-gray-200 hover:bg-gray-50"
              >
                Dismiss All
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  ToastService.info({
                    title: "Multiple Toasts",
                    description: "This demonstrates multiple toasts at once"
                  });
                  setTimeout(() => ToastService.success({
                    title: "Second Toast",
                    description: "This is the second toast"
                  }), 500);
                  setTimeout(() => ToastService.warning({
                    title: "Third Toast",
                    description: "This is the third toast"
                  }), 1000);
                }}
                className="border-gray-200 hover:bg-gray-50"
              >
                Multiple Toasts
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
