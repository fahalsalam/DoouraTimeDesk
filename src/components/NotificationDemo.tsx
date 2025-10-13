"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { notificationService } from "@/services/notificationService"

export function NotificationDemo() {
  const addSuccessNotification = () => {
    notificationService.addSuccess(
      'Success!',
      'This is a success notification with an action button.',
      {
        label: 'View Details',
        onClick: () => {
          console.log('Success notification action clicked!')
        }
      }
    )
  }

  const addInfoNotification = () => {
    notificationService.addInfo(
      'Information',
      'This is an informational notification to keep you updated.'
    )
  }

  const addWarningNotification = () => {
    notificationService.addWarning(
      'Warning',
      'This is a warning notification. Please pay attention.',
      {
        label: 'Acknowledge',
        onClick: () => {
          console.log('Warning acknowledged!')
        }
      }
    )
  }

  const addErrorNotification = () => {
    notificationService.addError(
      'Error',
      'This is an error notification. Something went wrong.',
      {
        label: 'Retry',
        onClick: () => {
          console.log('Retrying...')
        }
      }
    )
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <h3 className="text-lg font-semibold">Notification Demo</h3>
      <p className="text-sm text-muted-foreground">
        Click the buttons below to test different types of notifications.
      </p>
      
      <div className="flex flex-wrap gap-2">
        <Button onClick={addSuccessNotification} variant="default">
          Add Success Notification
        </Button>
        <Button onClick={addInfoNotification} variant="secondary">
          Add Info Notification
        </Button>
        <Button onClick={addWarningNotification} variant="outline">
          Add Warning Notification
        </Button>
        <Button onClick={addErrorNotification} variant="destructive">
          Add Error Notification
        </Button>
      </div>
    </div>
  )
}
