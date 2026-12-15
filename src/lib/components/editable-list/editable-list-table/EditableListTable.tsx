import { ComponentList, ModeledVoidComponent } from "@mvc-react/components";
import {
    InitializedModel,
    ModelView,
    newReadonlyModel
} from "@mvc-react/mvc";
import {
    TableRowModel,
    TableRowModelInteraction,
} from "../../livestock-table/table-row/table-row-model";
import TableRow from "../../livestock-table/table-row/TableRow";
import { EditableListTableModel } from "./editable-list-table";

const EditableListTable = function ({ model }) {
	const { modelView, interact } = model
	const { headings, items, selectedItem } = modelView;

	return (
		<div className="h-full w-full overflow-y-auto">
			<table className="w-full h-full border-collapse rounded-lg overflow-hidden border-gray-300">
				<thead className="max-w-full w-full">
					<tr className="text-white bg-gray-800">
						<th className="text-center max-md:hidden" scope="col">
							No.
						</th>
						{headings.map(heading => (
							<th key={heading} scope="col">
								{heading}
							</th>
						))}
					</tr>
				</thead>
				<tbody className="bg-gray-100">
					<ComponentList
						model={newReadonlyModel({
							Component: TableRow,
							componentModels: items.map(
								(item, index) =>
									({
										modelView: {
											cow: item,
											isSelected: selectedItem == item,
											rowNumber: index + 1,
										},
										interact: async function (
											interaction: TableRowModelInteraction,
										) {
											switch (interaction.type) {
												case "SELECT_COW": {
													const { cow: cowModel } =
														interaction.input;
													await interact({
														type: "SELECT_ITEM",
														input: {
															cow: cowModel,
														},
													});
												}
											}
										},
									}) as TableRowModel,
							),
						})}
					/>
				</tbody>
			</table>
		</div>
	);
} satisfies ModeledVoidComponent<
	InitializedModel<EditableListTableModel<ModelView>>
>;

export default EditableListTable;
