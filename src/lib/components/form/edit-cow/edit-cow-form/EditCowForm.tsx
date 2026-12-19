"use client";

import { ModeledVoidComponent } from "@mvc-react/components";
import { EditCowFormModel } from "./edit-cow-form-model";
import Form from "react-bootstrap/Form";
import { useEffect, useState } from "react";
import { Notification } from "@/lib/types/models/notification";
import Spinner from "react-bootstrap/Spinner";
import AddLocationDialog from "@/lib/components/add-location-dialog/AddLocationDialog";
import { useAddLocationDialog } from "@/lib/implementations/models/add-location-dialog";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cowSchema } from "@/lib/validation/cow";
import { format } from "date-fns-tz";

const EditCowForm = function ({ model }) {
	const { interact, modelView } = model;
	const { locations, cowTypes, cowToBeEdited } = modelView;
	const { id, name, type, tag, dob, location } = cowToBeEdited.modelView;
	const {
		control,
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(cowSchema),
		defaultValues: {
			name,
			dob: format(dob, "yyyy-MM-dd"),
			type,
			tag,
			location,
		},
	});
	const locationsMap = new Map<string, number>(
		locations.map(location => [location.name, location.id]),
	);
	const maxDate = format(new Date(), "yyyy-MM-dd");

	const [notification, setNotification] = useState<Notification<
		"submitting" | "failure"
	> | null>(null);

	const addLocationDialog = useAddLocationDialog(async newLocation => {
		await interact({
			type: "ADD_LOCATION",
			input: {
				newLocation,
				successCallback: location => setValue("location", location),
			},
		});
	});

	useEffect(() => {
		reset({
			name,
			dob: format(dob, "yyyy-MM-dd"),
			type,
			tag,
			location,
		});
	}, [dob, location, name, reset, tag, type]);

	return (
		<>
			<AddLocationDialog model={addLocationDialog} />
			<Form
				className="flex flex-col gap-4"
				onSubmit={handleSubmit(async form => {
					await interact({
						type: "SUBMIT",
						input: {
							id,
							updatedCow: form,
							pendingCallback() {
								setNotification({ type: "submitting" });
							},
							failureCallback(error) {
								setNotification({
									type: "failure",
									text: `${String(error)}`,
								});
							},
						},
					});
				})}
			>
				<div className="flex flex-col">
					<Form.Control
						{...register("name")}
						placeholder="Name"
						required
					/>
					<br />
					{errors.name && (
						<>
							<br />
							<span className="text-red-800 text-center">
								{errors.name.message}
							</span>
						</>
					)}
					<Form.Select {...register("type")}>
						{[
							...cowTypes.map((cowType, index) => (
								<option key={index}>{cowType.type}</option>
							)),
						]}
					</Form.Select>
					{errors.type && (
						<>
							<br />
							<span className="text-red-800 text-center">
								{errors.type.message}
							</span>
						</>
					)}
					<br />
					<Form.Control {...register("tag")} />
					{errors.tag && (
						<>
							<br />
							<span className="text-red-800 text-center">
								{errors.tag.message}
							</span>
						</>
					)}
					<br />
					<Form.Control
						{...register("dob")}
						type="date"
						placeholder="Date of Birth"
						max={maxDate}
					/>
					{errors.dob && (
						<>
							<br />
							<span className="text-red-800 text-center">
								{errors.dob.message}
							</span>
						</>
					)}
					<br />

					<div className="flex gap-2">
						<Controller
							control={control}
							name="location.name"
							render={({
								field: {
									name,
									value,
									onChange,
									onBlur,
									ref,
									disabled,
								},
							}) => (
								<>
									<Form.Select
										required
										ref={ref}
										name={name}
										value={value}
										disabled={disabled}
										defaultValue={value}
										onChange={e => {
											onChange(e);
											const name = e.target.value;
											const id = locationsMap.get(name)!;
											setValue("location", { id, name });
										}}
										onBlur={onBlur}
									>
										{[
											...locations.map(location => (
												<option key={location.id}>
													{location.name}
												</option>
											)),
										]}
									</Form.Select>
								</>
							)}
						/>
						<button
							className="flex min-w-[3em] p-2 items-center justify-center gap-2 rounded-lg! text-white bg-gray-700 disabled:bg-gray-400 hover:bg-gray-800"
							type="button"
							disabled={notification?.type == "submitting"}
							onClick={() =>
								addLocationDialog.interact({ type: "OPEN" })
							}
						>
							{notification?.type == "submitting" ? (
								<Spinner
									animation="border"
									color="white"
									className="size-6!"
								/>
							) : (
								<FontAwesomeIcon icon={faPlus} />
							)}
						</button>
					</div>
					{errors.location && (
						<>
							<br />
							{errors.location.name && (
								<span className="text-red-800 text-center">
									{errors.location.name.message}
								</span>
							)}
							{errors.location.id && (
								<span className="text-red-800 text-center">
									{errors.location.id.message}
								</span>
							)}
						</>
					)}
				</div>
				{notification?.type == "failure" && (
					<span className="text-red-800 text-center">
						{notification.text}
					</span>
				)}
				<div className="flex gap-2 justify-end">
					<button
						className="flex w-1/3 p-2 items-center justify-center gap-2 rounded-lg! text-white bg-gray-700 disabled:bg-gray-400 hover:bg-gray-800"
						type="submit"
						disabled={notification?.type == "submitting"}
					>
						{notification?.type == "submitting" ? (
							<Spinner
								animation="border"
								color="white"
								className="size-6!"
							/>
						) : (
							"Update Cow"
						)}
					</button>
				</div>
			</Form>
		</>
	);
} as ModeledVoidComponent<EditCowFormModel>;

export default EditCowForm;
