"use client";

import { ModeledVoidComponent } from "@mvc-react/components";
import { LivestockContentModel } from "./livestock-content-model";
import CowDialog from "@/lib/components/form/cow/CowDialog";
import RemoveCowDialog from "@/lib/components/form/remove-cow/RemoveCowDialog";
import LivestockTable from "@/lib/components/livestock-table/LivestockTable";
import { ToastNotificationType } from "@/lib/components/notification-toast/notification-toast-model";
import NotificationToast from "@/lib/components/notification-toast/NotificationToast";
import { cowDialogVIInterface } from "@/lib/implementations/models/cow-dialog";
import { livestockTableVIInterface } from "@/lib/implementations/models/livestock-table";
import { notificationToastVIInterface } from "@/lib/implementations/models/notification-toast";
import { removeCowDialogVIInterface } from "@/lib/implementations/models/remove-cow-dialog";
import { CowModel } from "@/lib/types/models/cow";
import {
	useInitializedStatefulInteractiveModel,
	useNewStatefulInteractiveModel,
} from "@mvc-react/stateful";
import { LivestockNotificationType } from "../Livestock";
import { useLayoutEffect } from "react";
import equals from "fast-deep-equal";
import { Location } from "@/lib/types/miscellaneous";

const LivestockContent = function ({ model }) {
	const { cattleRepository, notifier } = model.modelView;
	const { modelView: repositoryModelView } = cattleRepository;
	const { notification } = notifier.modelView;

	const notificationToast = useInitializedStatefulInteractiveModel(
		notificationToastVIInterface(notifier),
		{
			notification,
			typeToToastTypeMap: new Map<
				LivestockNotificationType,
				ToastNotificationType
			>([
				["success", "success"],
				["failure", "failure"],
			]),
			open: false,
			wasDisplayed: false,
		},
	);
	const submitSuccessCallback = async () => {
		await livestockTable.interact({ type: "RESET_SELECTED_COW" });
	};
	const cowDialog = useNewStatefulInteractiveModel(
		cowDialogVIInterface({
			cattleRepository,
			async pendingCallback() {
				await notifier.interact({
					type: "NOTIFY",
					input: { notification: { type: "pending" } },
				});
			},
			async successCallback(cow) {
				await submitSuccessCallback();
				await notifier.interact({
					type: "NOTIFY",
					input: {
						notification: {
							text: `${cow.name} successfully ${cowDialog.modelView?.cowToBeEdited ? "updated" : "added"}`,
							type: "success",
						},
					},
				});
			},
			async failureCallback() {
				await notifier.interact({
					type: "CLEAR",
				});
			},
		}),
	);
	const removeCowDialog = useNewStatefulInteractiveModel(
		removeCowDialogVIInterface(
			cattleRepository,
			async () => {
				await notifier.interact({
					type: "NOTIFY",
					input: {
						notification: {
							type: "pending",
						},
					},
				});
				await removeCowDialog.interact({ type: "CLOSE" });
			},
			async cow => {
				await notifier.interact({
					type: "NOTIFY",
					input: {
						notification: {
							text: `${cow.modelView.name} successfully removed`,
							type: "success",
						},
					},
				});
				await submitSuccessCallback();
			},
			async error => {
				await notifier.interact({
					type: "NOTIFY",
					input: {
						notification: {
							type: "failure",
							text: `Failed to remove cow: ${error}`,
						},
					},
				});
			},
		),
	);
	const addCowCallback = async () => {
		await cowDialog.interact({
			type: "OPEN",
			input: {
				locations: repositoryModelView.allLocations,
				cowTypes: repositoryModelView.cowTypes,
			},
		});
	};
	const removeCowCallback = (cow: CowModel) => {
		removeCowDialog.interact({
			type: "OPEN",
			input: {
				cowToBeRemoved: cow,
			},
		});
	};
	const editCowCallback = async (cow: CowModel) => {
		await cowDialog.interact({
			type: "OPEN",
			input: {
				cowToBeEdited: cow,
				locations: repositoryModelView.allLocations,
				cowTypes: repositoryModelView.cowTypes,
			},
		});
	};
	const livestockTable = useInitializedStatefulInteractiveModel(
		livestockTableVIInterface(
			addCowCallback,
			editCowCallback,
			removeCowCallback,
		),
		{
			tableContent: {
				cattle: repositoryModelView.cattle,
				locations: repositoryModelView.activeLocations,
			},
			selectedLocation: repositoryModelView.activeLocations[0],
			notification,
		},
	);

	useLayoutEffect(() => {
		if (!equals(notification, livestockTable.modelView.notification)) {
			livestockTable.interact({
				type: "UPDATE_NOTIFICATION",
				input: { notification },
			});
		}
		if (!equals(notification, notificationToast.modelView.notification)) {
			notificationToast.interact({
				type: "UPDATE_NOTIFICATION",
				input: { notification },
			});
		}
	}, [notification, livestockTable, notificationToast]);

	useLayoutEffect(() => {
		const updatedTableContent: {
			cattle: CowModel[];
			locations: Location[];
		} = {
			cattle: repositoryModelView.cattle,
			locations: repositoryModelView.activeLocations,
		};
		if (
			!equals(updatedTableContent, livestockTable.modelView.tableContent)
		) {
			livestockTable.interact({
				type: "UPDATE_CONTENT",
				input: {
					tableContent: {
						cattle: repositoryModelView.cattle,
						locations: repositoryModelView.activeLocations,
					},
				},
			});
		}
	}, [
		livestockTable,
		repositoryModelView.activeLocations,
		repositoryModelView.cattle,
	]);

	return (
		<>
			<LivestockTable model={livestockTable} />
			{cowDialog.modelView && (
				<CowDialog
					model={{
						...cowDialog,
						modelView: cowDialog.modelView,
					}}
				/>
			)}
			{cowDialog.modelView && (
				<CowDialog
					model={{
						...cowDialog,
						modelView: cowDialog.modelView,
					}}
				/>
			)}
			{removeCowDialog.modelView && (
				<RemoveCowDialog
					model={{
						...removeCowDialog,
						modelView: removeCowDialog.modelView,
					}}
				/>
			)}
			<NotificationToast model={{ ...notificationToast }} />
		</>
	);
} as ModeledVoidComponent<LivestockContentModel>;

export default LivestockContent;
