"use client";

import { cowFormVIInterface } from "@/lib/implementations/models/cow-form";
import { ModeledVoidComponent } from "@mvc-react/components";
import { useInitializedStatefulInteractiveModel } from "@mvc-react/stateful";
import Modal from "react-bootstrap/Modal";
import CowForm from "./cow-form/CowForm";
import { CowDialogModel } from "./cow-dialog-model";

const CowDialog = function ({ model }) {
	const { interact, modelView } = model;
	const { shown, locations, cowToBeEdited, cowTypes, formTools } = modelView;
	const { modelView: formModelView, interact: formModelInteract } =
		useInitializedStatefulInteractiveModel(
			cowFormVIInterface({
				...formTools,
				async successCallback(cow) {
					formTools.successCallback?.(cow);
					await interact({ type: "CLOSE" });
				},
			}),
			{
				cowToBeEdited,
				locations,
				cowTypes,
			},
		);

	return (
		<Modal
			show={shown}
			onHide={() =>
				interact({
					type: "CLOSE",
				})
			}
		>
			<Modal.Header
				className="bg-gray-700 text-white"
				closeButton
				closeVariant="white"
			>
				<Modal.Title>
					{cowToBeEdited ? "Edit Cow" : "Add Cow"}
				</Modal.Title>
			</Modal.Header>
			<Modal.Body>
				<CowForm
					model={{
						modelView: { ...formModelView, cowToBeEdited },
						interact: formModelInteract,
					}}
				/>
			</Modal.Body>
		</Modal>
	);
} as ModeledVoidComponent<CowDialogModel>;

export default CowDialog;
