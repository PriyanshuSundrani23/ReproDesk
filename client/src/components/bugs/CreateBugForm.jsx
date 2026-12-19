import { useState } from 'react';
import './CreateBugForm.css';

/**
 * CreateBugForm (Child Component)
 * 
 * Responsibilities:
 * - Owns its own local form input state (controlled inputs).
 * - Validates user input before submission.
 * - Communicates with the parent (DashboardPage) via callback props:
 *     - onCreateBug: sends the validated bug data to the parent.
 *     - onClose: informs the parent that the user cancelled or closed the form.
 */
function CreateBugForm({ onClose, onCreateBug, initialBug = null }) {
  const isEditMode = Boolean(initialBug);

  // 1. Local state for form fields (controlled component pattern)
  const [formData, setFormData] = useState({
    title: initialBug?.title ?? '',
    description: initialBug?.description ?? '',
    priority: initialBug?.priority ?? 'Medium', // sensible default priority
    assignee: initialBug?.assignee ?? '',
  });

  // 2. Local state for validation errors
  const [errors, setErrors] = useState({});

  // 3. Submission state (ready for future async backend integration)
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to validate a single field without duplicating rules
  const validateField = (name, value) => {
    const trimmedValue = value.trim();

    if (name === 'title') {
      if (!trimmedValue) {
        return 'Bug title is required.';
      }
      if (trimmedValue.length < 5) {
        return 'Title must be at least 5 characters.';
      }
    }

    if (name === 'description') {
      if (!trimmedValue) {
        return 'Description is required.';
      }
    }

    return '';
  };

  // 3. Generic change handler for all input fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Immutable state update: copy existing fields, update the active field
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    // Re-validate this field only if it currently has an error
    if (errors[name]) {     //const { name, value } = e.target;
      const fieldError = validateField(name, value);
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: fieldError,
      }));
    }
  };

  // 4. Validate form inputs
  const validate = () => {
    const newErrors = {};

    const titleError = validateField('title', formData.title);
    if (titleError) {
      newErrors.title = titleError;
    }

    const descriptionError = validateField('description', formData.description);
    if (descriptionError) {
      newErrors.description = descriptionError;
    }

    return newErrors;
  };

  // 5. Handle form submission
  const handleSubmit = async (e) => {
    // Prevent the default browser reload on form submission
    e.preventDefault();

    const validationErrors = validate();

    // If validation fails, store errors and prevent submission
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
    };

    if (isEditMode) {
      payload.assignee = formData.assignee.trim() || null;
    }

    setIsSubmitting(true);
    try {
      // Call the parent's callback with the trimmed, valid bug data
      await onCreateBug(payload);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="create-bug-card">
      <div className="form-header">
        <h3 className="form-title">{isEditMode ? 'Edit Bug' : 'Report a New Bug'}</h3>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close form"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {/* Bug Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="title">
              Bug Title <span className="required-star">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Navigation bar overlaps on mobile screens"
              className={`form-input ${errors.title ? 'input-error' : ''}`}
              value={formData.title}
              onChange={handleChange}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
            />
            {errors.title && (
              <span id="title-error" className="error-message">
                {errors.title}
              </span>
            )}
          </div>

          {/* Priority */}
          <div className="form-group">
            <label className="form-label" htmlFor="priority">
              Priority
            </label>
            <select
              id="priority"
              name="priority"
              className="form-select"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label" htmlFor="description">
            Description <span className="required-star">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            placeholder="Describe what happened, expected behavior, and steps to reproduce..."
            className={`form-textarea ${errors.description ? 'input-error' : ''}`}
            rows={4}
            value={formData.description}
            onChange={handleChange}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
          {errors.description && (
            <span id="description-error" className="error-message">
              {errors.description}
            </span>
          )}
        </div>

        {/* Assignee (shown when editing an existing bug) */}
        {isEditMode && (
          <div className="form-group">
            <label className="form-label" htmlFor="assignee">
              Assignee
            </label>
            <input
              id="assignee"
              name="assignee"
              type="text"
              placeholder="Leave blank for Unassigned"
              className="form-input"
              value={formData.assignee}
              onChange={handleChange}
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? isEditMode ? 'Saving...' : 'Submitting...'
              : isEditMode ? 'Save Changes' : 'Submit Bug'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateBugForm;
