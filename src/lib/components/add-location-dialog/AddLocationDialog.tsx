import { AddLocationDialogModel } from "@/lib/types/models/add-location-dialog";
import { cowLocationSchema } from "@/lib/validation/cow";
import { ModeledVoidComponent } from "@mvc-react/components";
import Spinner from "react-bootstrap/esm/Spinner";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const AddLocationDialog = function ({ model }) {
	const { modelView, interact } = model;
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm({
		resolver: zodResolver(cowLocationSchema),
		defaultValues: {
			name: "",
		},
		mode: "onChange",
	});

	return (
		<Modal
			show={modelView?.isOpen}
			onHide={() =>
				interact({
					type: "CLOSE",
				})
			}
			onExited={() => {
				reset();
			}}
		>
			<Modal.Header
				className="bg-gray-700 text-white"
				closeButton
				closeVariant="white"
			>
				<Modal.Title>Add Location</Modal.Title>
			</Modal.Header>
			<Modal.Body>
				<Form
					className="flex flex-col gap-4"
					onSubmit={handleSubmit(async form => {
						await interact({
							type: "ADD_LOCATION",
							input: {
								form,
							},
						});
						interact({ type: "CLOSE" });
					})}
				>
					<Form.Group className="flex flex-col">
						<Form.Control
							{...register("name")}
							placeholder="Location Name"
						/>
						{errors.name && (
							<>
								<br />
								<span className="text-red-800 text-sm">
									{errors.name.message}
								</span>
							</>
						)}
					</Form.Group>

					<div className="flex gap-2 justify-end">
						<button
							className="flex w-1/3 p-2 items-center justify-center gap-2 rounded-lg! text-white bg-gray-700 disabled:bg-gray-400 hover:bg-gray-800"
							type="submit"
							disabled={isSubmitting}
						>
							{isSubmitting ? (
								<Spinner
									animation="border"
									color="white"
									className="size-6!"
								/>
							) : (
								"Add Location"
							)}
						</button>
					</div>
				</Form>
			</Modal.Body>
		</Modal>
	);
} satisfies ModeledVoidComponent<AddLocationDialogModel>;

export default AddLocationDialog;
