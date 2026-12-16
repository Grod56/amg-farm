import { NewLocation } from "@/lib/validation/cow";
import {
	InputModelInteraction,
	InteractiveModel,
	ModelInteraction,
} from "@mvc-react/mvc";

export type AddLocationDialogModelView = {
	isOpen: boolean;
};

export type AddLocationDialogModelInteraction =
	| ModelInteraction<"OPEN" | "CLOSE">
	| InputModelInteraction<
			"ADD_LOCATION",
			{
				form: NewLocation;
			}
	  >;

export type AddLocationDialogModel = InteractiveModel<
	AddLocationDialogModelView,
	AddLocationDialogModelInteraction
>;
