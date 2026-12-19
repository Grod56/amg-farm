"use client";

import { editCowFormVIInterface } from "@/lib/implementations/models/edit-cow-form";
import { ModeledVoidComponent } from "@mvc-react/components";
import { useInitializedStatefulInteractiveModel } from "@mvc-react/stateful";
import Modal from "react-bootstrap/Modal";
import { EditCowDialogModel } from "./edit-cow-dialog-model";
import EditCowForm from "./edit-cow-form/EditCowForm";

const EditCowDialog = function ({ model }) {
	const { interact, modelView } = model;
	const { shown, locations, cowToBeEdited, cowTypes, formTools } = modelView;
	const { name, tag, type, location, dob } = cowToBeEdited.modelView;
	const { modelView: formModelView, interact: formModelInteract } =
		useInitializedStatefulInteractiveModel(
			editCowFormVIInterface({
				...formTools,
				async successCallback(cow) {
					await interact({ type: "CLOSE" });
					await formTools.successCallback?.(cow);
				},
			}),
			{
				cowToBeEdited,
				fields: { name, type, tag, dob, location },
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
				<Modal.Title>Edit Cow</Modal.Title>
			</Modal.Header>
			<Modal.Body>
				<EditCowForm
					model={{
						modelView: { ...formModelView, cowToBeEdited },
						interact: formModelInteract,
					}}
				/>
			</Modal.Body>
		</Modal>
	);
} as ModeledVoidComponent<EditCowDialogModel>;

export default EditCowDialog;
