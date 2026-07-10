const {body, validationResult} = require("express-validator");

const validateBook =[
    body("title")
    .trim()
    .notEmpty()
    .withMessage("Book title is required.")
    .isLength({min: 3})
    .withMessage("Title must contain at least 3 characters."),

    body("author")
    .trim()
    .notEmpty()
    .withMessage("Author name is required."),

    body("description")
    .optional()
    .isLength({max:500})
    .withMessage("Description cannot exceed 500 characters."),


    body("published_date")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format."),

    (req, res, next) => {
        const errors = validationResult(req);

        if(!error.isEmpty()) {
            return res.status(400).json({
                success:false,
                errors:error.array()
            });
        }

        next();
    }
];

module.exports = {
    validateBook
};